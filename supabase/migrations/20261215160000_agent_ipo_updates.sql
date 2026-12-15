-- Scheduled-agent IPO details, alongside filing_private.agent_import for news.
-- The owner asked for the hourly agent to keep IPO pages up to date.
--  * filing_private.agent_ipo_upsert() is not exposed through the API; only the database
--    owner role (the operator's direct connection) can execute it.
--  * Records must come from an approved source with AI permission, on that source's host.
--  * It adds new IPOs and fills or corrects schedule and offer fields on IPOs that the same
--    source created. IPOs created by any other source (for example SEBI public issues) are
--    never modified; they are reported as skipped.
--  * While the agent_ipo_updates flag is off (default), new rows stay private and published
--    IPOs are not changed. While it is on, rows are marked verified and become public.
--  * Each call also refreshes the status of that source's IPOs from their dates.
begin;
alter table public.editorial_batches drop constraint editorial_batches_action_check;
alter table public.editorial_batches add constraint editorial_batches_action_check
 check(action in ('check','import','rollback','error','agent_import','agent_ipo'));
insert into public.feature_flags(key,enabled,description) values
 ('agent_ipo_updates',false,'Let the scheduled agent publish and update IPO details from approved, AI-enabled sources without manual review.')
 on conflict (key) do nothing;

create function filing_private.ipo_stage(o date,c date,a date,l date,today date) returns text language sql immutable set search_path='' as $$
 select case when today<o then 'upcoming' when today<=c then 'open'
  when l is not null and today>=l then 'listed'
  when a is not null and today>=a then 'listing_upcoming'
  when a is not null then 'allotment_awaited' else 'closed' end
$$;
revoke all on function filing_private.ipo_stage(date,date,date,date,date) from public,anon,authenticated;

create function filing_private.agent_ipo_upsert(p_rows jsonb) returns jsonb language plpgsql security definer set search_path='' as $$
declare
 r jsonb; s public.sources; link text; name text; pos int:=0; skipped jsonb:='[]'; errors jsonb:='[]'; changes jsonb:='[]';
 field_name text; publish boolean; batch uuid; today date:=(now() at time zone 'Asia/Kolkata')::date;
 o date; c date; a date; l date; lo numeric; hi numeric; lot int; total numeric; fresh numeric; ofs numeric; seg text;
 existing public.ipos; rid uuid; base text; slug_try text; n int; checked timestamptz; touched uuid[]:='{}';
 d text:=encode(sha256(convert_to(coalesce(p_rows::text,''),'UTF8')),'hex');
begin
 if p_rows is null or jsonb_typeof(p_rows)<>'array' or jsonb_array_length(p_rows) not between 1 and 50
   or octet_length(p_rows::text)>200000 then raise exception 'Invalid batch'; end if;
 perform pg_advisory_xact_lock(572382);
 select coalesce((select enabled from public.feature_flags where key='agent_ipo_updates'),false) into publish;
 for r in select value from jsonb_array_elements(p_rows) loop
  pos:=pos+1; field_name:='record'; rid:=null;
  begin
   if jsonb_typeof(r)<>'object' or r->>'type' is distinct from 'ipo_update' then raise exception 'Only ipo_update records are accepted'; end if;
   if exists(select from jsonb_object_keys(r) k where k not in ('type','source','url','verified','checkedAt','company','segment','open','close',
     'allotment','listing','priceLow','priceHigh','lotSize','issueSizeCrore','freshIssueCrore','offerForSaleCrore','registrar','exchange','description','tentative'))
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
   field_name:='company'; name:=trim(r->>'company');
   if coalesce(length(name),0) not between 2 and 200 then raise exception 'Company must contain 2-200 characters'; end if;
   field_name:='segment'; seg:=r->>'segment'; if seg not in ('mainboard','sme') then raise exception 'Segment must be mainboard or sme'; end if;
   field_name:='open'; o:=(r->>'open')::date; field_name:='close'; c:=(r->>'close')::date;
   if o is null or c is null or c<o or c-o>30 then raise exception 'Open and close dates are required and must be in order'; end if;
   field_name:='allotment'; a:=(r->>'allotment')::date; if a is not null and a<c then raise exception 'Allotment cannot precede close'; end if;
   field_name:='listing'; l:=(r->>'listing')::date; if l is not null and (l<c or l<coalesce(a,c)) then raise exception 'Listing cannot precede allotment or close'; end if;
   field_name:='priceLow'; lo:=(r->>'priceLow')::numeric; field_name:='priceHigh'; hi:=(r->>'priceHigh')::numeric;
   if (lo is not null and (lo<=0 or lo>1000000)) or (hi is not null and (hi<=0 or hi>1000000)) or (lo is not null and hi is not null and hi<lo)
    then raise exception 'Price band is invalid'; end if;
   field_name:='lotSize'; lot:=(r->>'lotSize')::int; if lot is not null and lot not between 1 and 10000000 then raise exception 'Lot size is invalid'; end if;
   field_name:='issueSizeCrore'; total:=(r->>'issueSizeCrore')::numeric*10000000;
   field_name:='freshIssueCrore'; fresh:=(r->>'freshIssueCrore')::numeric*10000000;
   field_name:='offerForSaleCrore'; ofs:=(r->>'offerForSaleCrore')::numeric*10000000;
   if least(total,fresh,ofs)<0 or greatest(total,fresh,ofs)>1e14 then raise exception 'Issue size is invalid'; end if;
   if total is not null and coalesce(fresh,0)+coalesce(ofs,0)>total*1.01 then field_name:='issueSizeCrore'; raise exception 'Fresh issue and offer for sale exceed the issue size'; end if;
   field_name:='registrar'; if r->>'registrar' is not null and length(trim(r->>'registrar')) not between 2 and 200 then raise exception 'Registrar must contain 2-200 characters'; end if;
   field_name:='exchange'; if r->>'exchange' is not null and length(trim(r->>'exchange')) not between 2 and 60 then raise exception 'Exchange must contain 2-60 characters'; end if;
   field_name:='description'; if r->>'description' is not null and length(trim(r->>'description')) not between 1 and 2000 then raise exception 'Description must contain 1-2000 characters'; end if;
   field_name:='tentative'; if r ? 'tentative' and jsonb_typeof(r->'tentative')<>'boolean' then raise exception 'Tentative must be true or false'; end if;
   field_name:='company';
   -- Match on the source page or on the company name (ignoring "Limited"/"Ltd") within the same bidding month.
   select * into existing from public.ipos i where i.source_url=link
     or (regexp_replace(lower(i.company_name),'[^a-z0-9]+|limited$|ltd$','','g')=regexp_replace(lower(name),'[^a-z0-9]+|limited$|ltd$','','g')
         and i.open_date between o-31 and o+31)
    order by (i.source_url=link) desc limit 1 for update;
   if found then
    if existing.source_id<>s.id then
     skipped:=skipped||jsonb_build_array(jsonb_build_object('record',pos,'company',name,'reason','IPO exists under another source'));
    elsif existing.verified_at is not null and not publish then
     skipped:=skipped||jsonb_build_array(jsonb_build_object('record',pos,'company',name,'reason','Published IPO cannot change while agent_ipo_updates is off'));
    else
     update public.ipos set open_date=o,close_date=c,allotment_date=coalesce(a,allotment_date),listing_date=coalesce(l,listing_date),
       price_low=coalesce(lo,price_low),price_high=coalesce(hi,price_high),lot_size=coalesce(lot,lot_size),
       issue_size_rupees=coalesce(total,issue_size_rupees),fresh_issue_rupees=coalesce(fresh,fresh_issue_rupees),offer_for_sale_rupees=coalesce(ofs,offer_for_sale_rupees),
       registrar=coalesce(trim(r->>'registrar'),registrar),exchange=coalesce(trim(r->>'exchange'),exchange),description=coalesce(trim(r->>'description'),description),
       schedule_tentative=coalesce((r->>'tentative')::boolean,schedule_tentative),segment=seg,
       status=filing_private.ipo_stage(o,c,coalesce(a,allotment_date),coalesce(l,listing_date),today),
       verified_at=case when publish then checked else verified_at end
      where id=existing.id returning id into rid;
    end if;
   else
    base:=trim(both '-' from regexp_replace(lower(regexp_replace(name,'\m(Limited|Ltd)\.?$','','i')),'[^a-z0-9]+','-','g'));
    if base='' then raise exception 'Company name cannot form a page address'; end if;
    slug_try:=left(base,160); n:=1;
    while exists(select from public.ipos where slug=slug_try) loop n:=n+1; slug_try:=left(base,160)||'-'||n; end loop;
    insert into public.ipos(source_id,source_url,company_name,slug,segment,status,open_date,close_date,allotment_date,listing_date,price_low,price_high,lot_size,
      issue_size_rupees,fresh_issue_rupees,offer_for_sale_rupees,registrar,exchange,description,schedule_tentative,verified_at)
     values(s.id,link,name,slug_try,seg,filing_private.ipo_stage(o,c,a,l,today),o,c,a,l,lo,hi,lot,total,fresh,ofs,
      nullif(trim(r->>'registrar'),''),nullif(trim(r->>'exchange'),''),nullif(trim(r->>'description'),''),coalesce((r->>'tentative')::boolean,true),
      case when publish then checked end)
     returning id into rid;
   end if;
   if rid is not null then
    touched:=touched||s.id;
    changes:=changes||jsonb_build_array(jsonb_build_object('table','ipos','id',rid,'checkedAt',r->>'checkedAt','source',s.key,
      'action',case when existing.id is null then 'insert' else 'update' end,'published',publish));
   end if;
   existing:=null;
  exception when others then
   existing:=null;
   errors:=errors||jsonb_build_array(jsonb_build_object('record',pos,'field',field_name,'message',sqlerrm));
  end;
 end loop;
 -- Keep statuses current for the sources this run used.
 update public.ipos i set status=filing_private.ipo_stage(i.open_date,i.close_date,i.allotment_date,i.listing_date,today)
  where i.source_id=any(touched) and i.open_date is not null and i.close_date is not null
   and i.status is distinct from filing_private.ipo_stage(i.open_date,i.close_date,i.allotment_date,i.listing_date,today)
   and (publish or i.verified_at is null);
 insert into public.editorial_batches(actor,action,digest,items,skipped,error_code)
  values(null,'agent_ipo',d,changes,jsonb_array_length(skipped),case when jsonb_array_length(errors)>0 then left(errors::text,2000) end)
  returning id into batch;
 return jsonb_build_object('batch',batch,'checked',pos,'accepted',jsonb_array_length(changes),'published',publish,
  'changes',(select coalesce(jsonb_agg(x||jsonb_build_object('slug',i.slug)),'[]') from jsonb_array_elements(changes) x join public.ipos i on i.id=(x->>'id')::uuid),
  'skipped',skipped,'errors',errors);
end $$;
revoke all on function filing_private.agent_ipo_upsert(jsonb) from public,anon,authenticated,service_role;
commit;
