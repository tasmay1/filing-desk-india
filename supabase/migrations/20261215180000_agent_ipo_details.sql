-- Scheduled-agent IPO detail fill (registrar, lead managers, promoters, allotment link,
-- financials, strengths, risks). The owner asked for IPO pages such as Govindah Nutrition,
-- which come from SEBI public issues, to stop showing "Not supplied" for these sections.
--  * filing_private.agent_ipo_details() is not exposed through the API; only the database
--    owner role (the operator's direct connection) can execute it, like agent_ipo_upsert.
--  * Records must come from an approved source with AI permission, on that source's host.
--  * It works on any existing IPO, whichever source created it, but it only FILLS fields that
--    are empty. Stored values are never overwritten; differing values are reported as conflicts.
--  * Strengths and risks are accepted only from SEBI offer documents (source key 'issues'),
--    which needs the owner to enable AI use for that source.
--  * Each filled field is credited in ipos.detail_sources (source, page, check time).
--  * While agent_ipo_updates is off (default), published IPOs are not changed.
begin;
alter table public.ipos add column detail_sources jsonb not null default '[]'
 check (jsonb_typeof(detail_sources)='array' and jsonb_array_length(detail_sources)<=40);

alter table public.editorial_batches drop constraint editorial_batches_action_check;
alter table public.editorial_batches add constraint editorial_batches_action_check
 check(action in ('check','import','rollback','error','agent_import','agent_ipo','agent_ipo_details'));

-- Text list: 1-15 unique entries of min..max characters.
create function filing_private.agent_text_list(v jsonb, max_items int, min_len int, max_len int) returns text[]
language plpgsql immutable set search_path='' as $$
declare out text[]:='{}'; t text; e jsonb;
begin
 if v is null or v='null'::jsonb then return null; end if;
 if jsonb_typeof(v)<>'array' or jsonb_array_length(v) not between 1 and max_items then raise exception 'Expected a list of 1-% entries',max_items; end if;
 for e in select value from jsonb_array_elements(v) loop
  if jsonb_typeof(e)<>'string' then raise exception 'List entries must be text'; end if;
  t:=regexp_replace(trim(e#>>'{}'),'\s+',' ','g');
  if length(t) not between min_len and max_len then raise exception 'List entries must contain %-% characters',min_len,max_len; end if;
  if lower(t)=any(select lower(x) from unnest(out) x) then raise exception 'Duplicate list entry'; end if;
  out:=array_append(out,t);
 end loop;
 return out;
end $$;
revoke all on function filing_private.agent_text_list(jsonb,int,int,int) from public,anon,authenticated,service_role;

-- Financials in crore: {"Mar 2026": {"totalIncome": 225.37, ...}, ...} -> stored with snake_case metrics and a unit.
create function filing_private.agent_financials(v jsonb) returns jsonb
language plpgsql immutable set search_path='' as $$
declare out jsonb:='{}'; p record; m record; row jsonb; k text;
 metrics constant jsonb:='{"assets":"assets","totalIncome":"total_income","revenue":"revenue","ebitda":"ebitda","profitAfterTax":"profit_after_tax",
   "netWorth":"net_worth","reservesAndSurplus":"reserves_and_surplus","totalBorrowing":"total_borrowing"}';
begin
 if v is null or v='null'::jsonb then return null; end if;
 if jsonb_typeof(v)<>'object' or (select count(*) from jsonb_object_keys(v)) not between 1 and 6 then raise exception 'Financials need 1-6 periods'; end if;
 for p in select key,value from jsonb_each(v) loop
  if p.key !~ '^(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec) 20[0-9]{2}$' then raise exception 'Period must look like "Mar 2026"'; end if;
  if jsonb_typeof(p.value)<>'object' or (select count(*) from jsonb_object_keys(p.value))=0 then raise exception 'Each period needs at least one metric'; end if;
  row:='{}';
  for m in select key,value from jsonb_each(p.value) loop
   k:=metrics->>m.key;
   if k is null then raise exception 'Unknown financial metric %',m.key; end if;
   if jsonb_typeof(m.value)<>'number' or abs((m.value#>>'{}')::numeric)>10000000 then raise exception 'Financial values must be numbers in crore'; end if;
   row:=row||jsonb_build_object(k,m.value);
  end loop;
  out:=out||jsonb_build_object(p.key,row);
 end loop;
 return jsonb_build_object('unit','₹ crore')||out;
end $$;
revoke all on function filing_private.agent_financials(jsonb) from public,anon,authenticated,service_role;

create function filing_private.agent_ipo_details(p_rows jsonb) returns jsonb language plpgsql security definer set search_path='' as $$
declare
 r jsonb; s public.sources; link text; pos int:=0; skipped jsonb:='[]'; errors jsonb:='[]'; changes jsonb:='[]';
 field_name text; publish boolean; batch uuid; checked timestamptz; i public.ipos;
 reg text; allot text; allot_host text; lm text[]; pr text[]; st text[]; rk text[]; fin jsonb;
 filled text[]; conflicts text[];
 d text:=encode(sha256(convert_to(coalesce(p_rows::text,''),'UTF8')),'hex');
 -- Registrar and exchange allotment pages (host or subdomain).
 allot_hosts constant text[]:=array['bseindia.com','nseindia.com','mpms.mufg.com','linkintime.co.in','kfintech.com',
   'bigshareonline.com','skylinerta.com','cameoindia.com','purvashare.com','maashitla.com','integratedregistry.in'];
begin
 if p_rows is null or jsonb_typeof(p_rows)<>'array' or jsonb_array_length(p_rows) not between 1 and 50
   or octet_length(p_rows::text)>400000 then raise exception 'Invalid batch'; end if;
 perform pg_advisory_xact_lock(572382);
 select coalesce((select enabled from public.feature_flags where key='agent_ipo_updates'),false) into publish;
 for r in select value from jsonb_array_elements(p_rows) loop
  pos:=pos+1; field_name:='record'; i:=null; filled:='{}'; conflicts:='{}';
  begin
   if jsonb_typeof(r)<>'object' or r->>'type' is distinct from 'ipo_details' then raise exception 'Only ipo_details records are accepted'; end if;
   if exists(select from jsonb_object_keys(r) k where k not in ('type','source','url','verified','checkedAt','slug',
     'registrar','officialAllotmentUrl','leadManagers','promoters','financialsCrore','strengths','risks'))
    then raise exception 'Unexpected field'; end if;
   field_name:='verified'; if (r->'verified') is distinct from 'true'::jsonb then raise exception 'Record must be verified'; end if;
   field_name:='checkedAt';
   if not coalesce((r->>'checkedAt') ~ '^[0-9]{4}-[0-9]{2}-[0-9]{2}T[0-9]{2}:[0-9]{2}:[0-9]{2}Z$',false) then raise exception 'Expected an ISO UTC verification timestamp'; end if;
   checked:=(r->>'checkedAt')::timestamptz;
   if checked>now() or checked<now()-interval '24 hours' then raise exception 'Verification must be within the last 24 hours'; end if;
   field_name:='source';
   select * into s from public.sources where key=r->>'source' and filing_private.source_allowed(id)
    and nullif(trim(authorization_reference),'') is not null and ai_allowed and nullif(trim(ai_reference),'') is not null for share;
   if not found then raise exception 'Source is not approved for AI-processed IPO details'; end if;
   field_name:='url'; link:=r->>'url';
   if link is null or length(link)>2000 or not starts_with(link,'https://'||split_part(s.homepage_url,'/',3)||'/') or link ~ '[[:space:]#\\]'
    then raise exception 'URL must use the approved source host'; end if;
   field_name:='slug';
   select * into i from public.ipos where slug=r->>'slug' for update;
   if not found then raise exception 'No IPO with this slug'; end if;
   -- Validate every supplied field before changing anything.
   field_name:='registrar'; reg:=nullif(regexp_replace(trim(r->>'registrar'),'\s+',' ','g'),'');
   if r ? 'registrar' and coalesce(length(reg),0) not between 2 and 200 then raise exception 'Registrar must contain 2-200 characters'; end if;
   field_name:='officialAllotmentUrl'; allot:=r->>'officialAllotmentUrl';
   if allot is not null then
    allot_host:=lower(substring(allot from '^https://([a-z0-9.-]+)(/|$)'));
    if allot_host is null or length(allot)>500 or allot ~ '[[:space:]\\"<>]'
      or not exists(select from unnest(allot_hosts) h where allot_host=h or allot_host like '%.'||h)
     then raise exception 'Allotment link must be an https registrar or exchange page'; end if;
   end if;
   field_name:='leadManagers'; lm:=filing_private.agent_text_list(r->'leadManagers',15,2,200);
   field_name:='promoters'; pr:=filing_private.agent_text_list(r->'promoters',15,2,200);
   field_name:='strengths'; st:=filing_private.agent_text_list(r->'strengths',10,10,500);
   field_name:='risks'; rk:=filing_private.agent_text_list(r->'risks',10,10,500);
   if (st is not null or rk is not null) and s.key<>'issues' then
    field_name:=case when st is not null then 'strengths' else 'risks' end;
    raise exception 'Strengths and risks are accepted only from SEBI offer documents';
   end if;
   field_name:='financialsCrore'; fin:=filing_private.agent_financials(r->'financialsCrore');
   field_name:='record';
   if i.verified_at is not null and not publish then
    skipped:=skipped||jsonb_build_array(jsonb_build_object('record',pos,'slug',i.slug,'reason','Published IPO cannot change while agent_ipo_updates is off'));
    continue;
   end if;
   -- Fill only empty fields; report differing stored values as conflicts.
   if reg is not null then if i.registrar is null then i.registrar:=reg; filled:=array_append(filled,'registrar');
     elsif lower(i.registrar)<>lower(reg) then conflicts:=array_append(conflicts,'registrar'); end if; end if;
   if allot is not null then if i.official_allotment_url is null then i.official_allotment_url:=allot; filled:=array_append(filled,'official_allotment_url');
     elsif i.official_allotment_url<>allot then conflicts:=array_append(conflicts,'official_allotment_url'); end if; end if;
   if lm is not null then if cardinality(i.lead_managers)=0 then i.lead_managers:=lm; filled:=array_append(filled,'lead_managers');
     elsif i.lead_managers<>lm then conflicts:=array_append(conflicts,'lead_managers'); end if; end if;
   if pr is not null then if cardinality(i.promoters)=0 then i.promoters:=pr; filled:=array_append(filled,'promoters');
     elsif i.promoters<>pr then conflicts:=array_append(conflicts,'promoters'); end if; end if;
   if st is not null then if cardinality(i.strengths)=0 then i.strengths:=st; filled:=array_append(filled,'strengths');
     elsif i.strengths<>st then conflicts:=array_append(conflicts,'strengths'); end if; end if;
   if rk is not null then if cardinality(i.risks)=0 then i.risks:=rk; filled:=array_append(filled,'risks');
     elsif i.risks<>rk then conflicts:=array_append(conflicts,'risks'); end if; end if;
   if fin is not null then if i.financials='{}'::jsonb then i.financials:=fin; filled:=array_append(filled,'financials');
     elsif i.financials<>fin then conflicts:=array_append(conflicts,'financials'); end if; end if;
   if cardinality(filled)=0 then
    skipped:=skipped||jsonb_build_array(jsonb_build_object('record',pos,'slug',i.slug,
      'reason',case when cardinality(conflicts)>0 then 'Stored values differ; not overwritten' else 'Nothing new to fill' end,'conflicts',to_jsonb(conflicts)));
    continue;
   end if;
   update public.ipos set registrar=i.registrar,official_allotment_url=i.official_allotment_url,lead_managers=i.lead_managers,
     promoters=i.promoters,strengths=i.strengths,risks=i.risks,financials=i.financials,
     detail_sources=(case when jsonb_array_length(detail_sources)>=40 then detail_sources-0 else detail_sources end)
       ||jsonb_build_array(jsonb_build_object('source',s.key,'name',s.name,'url',link,'checkedAt',r->>'checkedAt','fields',to_jsonb(filled))),
     updated_at=now()
    where id=i.id;
   changes:=changes||jsonb_build_array(jsonb_build_object('table','ipos','id',i.id,'slug',i.slug,'checkedAt',r->>'checkedAt','source',s.key,
     'filled',to_jsonb(filled),'conflicts',to_jsonb(conflicts),'published',i.verified_at is not null));
  exception when others then
   errors:=errors||jsonb_build_array(jsonb_build_object('record',pos,'field',field_name,'message',sqlerrm));
  end;
 end loop;
 insert into public.editorial_batches(actor,action,digest,items,skipped,error_code)
  values(null,'agent_ipo_details',d,changes,jsonb_array_length(skipped),case when jsonb_array_length(errors)>0 then left(errors::text,2000) end)
  returning id into batch;
 return jsonb_build_object('batch',batch,'checked',pos,'accepted',jsonb_array_length(changes),'publishFlag',publish,
  'changes',changes,'skipped',skipped,'errors',errors);
end $$;
revoke all on function filing_private.agent_ipo_details(jsonb) from public,anon,authenticated,service_role;
commit;
