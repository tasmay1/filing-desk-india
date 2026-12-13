-- Honor each source’s explicit AI processing permission for imported news.
begin;
create or replace function public.import_editorial(p_rows jsonb,p_check boolean default true) returns jsonb language plpgsql security invoker set search_path='' as $$
declare
 r jsonb; s public.sources; k text; host text; link text; title text; tab text; rid uuid;
 batch uuid; d text:=encode(sha256(convert_to(p_rows::text,'UTF8')),'hex'); changes jsonb:='[]';
 pos int:=0; problem text; moment timestamptz; skipped int:=0; reason text; field_name text:='record'; failure text;
begin
 if not public.is_admin() then raise exception 'Admin MFA required';end if;
 if p_rows is null or jsonb_typeof(p_rows)<>'array' or jsonb_array_length(p_rows) not between 1 and 500 or octet_length(p_rows::text)>1000000 then raise exception 'Invalid batch'; end if;
 perform pg_advisory_xact_lock(572382);
 if p_check is false and not exists(select from public.editorial_batches where action='check' and digest=d and actor=auth.uid() and created_at>=now()-interval '30 minutes') then raise exception 'Dry run required'; end if;
 begin
 for r in select value from jsonb_array_elements(p_rows) loop
  pos:=pos+1; rid:=null; k:=r->>'type';link:=r->>'url';title:=trim(r->>'title');reason:='invalid_record'; field_name:='record';
  if jsonb_typeof(r)<>'object' or r ?| array['status','published_at','verified_at','user_id','source_id'] then raise exception 'Object contains forbidden or invalid fields';end if;
  field_name:='title'; if coalesce(length(title),0) not between 1 and 200 then raise exception 'Title must contain 1–200 characters';end if;
  field_name:='verified'; if (r->'verified') is distinct from 'true'::jsonb then raise exception 'Record must be verified';end if;
  field_name:='checkedAt'; if not coalesce((r->>'checkedAt') ~ '^[0-9]{4}-[0-9]{2}-[0-9]{2}T[0-9:]+Z$',false) then raise exception 'Expected an ISO UTC verification timestamp';end if;
  if (r->>'checkedAt')::timestamptz>now() then raise exception 'Verification timestamp cannot be in the future';end if;
  field_name:='source';
  select * into s from public.sources where key=r->>'source' and filing_private.source_allowed(id)
   and nullif(trim(authorization_reference),'') is not null for share;
  if not found then raise exception 'Source permission is missing, pending, disabled, or expired';end if;
  field_name:='url'; host:=split_part(s.homepage_url,'/',3);
  if link is null or length(link)>2000 or not starts_with(link,'https://'||host||'/') or link ~ '[[:space:]#\\]'
    or (s.key='pib' and link !~ '[?&]PRID=[0-9]+(&|$)') then raise exception 'URL must use the approved source host and format';end if;
  if s.key='fed' and k='news' then field_name:='source'; raise exception 'Fed news permission currently covers release title, date and source link for private review only; editorial summaries and AI-derived analysis are outside the approved scope';end if;
  if k='news' and (not s.ai_allowed or nullif(trim(s.ai_reference),'') is null) then field_name:='source'; raise exception 'Source permission does not authorize AI-generated news processing';end if;
  reason:='invalid_'||case when k in ('news','event','filing','ipo') then k else 'type' end;
  if k='news' then
   tab:='articles';
   field_name:='summary'; if coalesce(length(trim(r->>'summary')),0) not between 1 and 2000 then raise exception 'Summary must contain 1–2000 characters';end if;
   field_name:='impact'; if coalesce(length(trim(r->>'impact')),0) not between 1 and 3000 then raise exception 'Impact must contain 1–3000 characters';end if;
   field_name:='category'; if not coalesce((r->>'category')~'^[a-z][a-z0-9_-]{1,79}$',false) then raise exception 'Category must use 2–80 lowercase letters, digits, hyphens or underscores and start with a letter';end if;
   field_name:='date'; if (r->>'date')::date is null or (r->>'date')::date>(now() at time zone 'Asia/Kolkata')::date then raise exception 'Date is invalid or in the future';end if;
   if r->>'detail' is not null and length(r->>'detail')>3000 then field_name:='detail';raise exception 'Detail must be at most 3000 characters';end if;
   insert into public.articles(source_id,source_url,slug,dedupe_key,headline,summary,what_happened,why_it_matters,companies,source_day,category,status,ai_generated,collected_at)
    select s.id,link,'desk-'||left(encode(sha256(convert_to(link,'UTF8')),'hex'),24),encode(sha256(convert_to(link,'UTF8')),'hex'),title,r->>'summary',coalesce(r->>'detail',r->>'summary'),r->>'impact',array_remove(array[r->>'company'],null),(r->>'date')::date,r->>'category','draft',true,now()
    where not exists(select from public.articles a where a.source_id=s.id and (a.source_url=link or (s.key='pib' and substring(a.source_url from '[?&]PRID=([0-9]+)')=substring(link from '[?&]PRID=([0-9]+)'))))
    on conflict do nothing returning id into rid;
  elsif k='filing' then
   tab:='filings'; field_name:='announcedAt';moment:=(r->>'announcedAt')::timestamptz;
   if moment is null or moment>now() or (r->>'announcedAt')!~'Z$' then raise exception 'Announcement timestamp is invalid or in the future';end if;
   field_name:='company'; if coalesce(length(trim(r->>'company')),0) not between 1 and 200 then raise exception 'Company must contain 1–200 characters';end if;
   field_name:='summary'; if coalesce(length(trim(r->>'summary')),0) not between 1 and 2000 then raise exception 'Summary must contain 1–2000 characters';end if;
   field_name:='category'; if nullif(trim(r->>'category'),'') is null then raise exception 'Category is required';end if;
   insert into public.filings(company_name,symbol,sector,category,title,summary,source_id,document_url,dedupe_key,announced_at)
    select r->>'company',r->>'symbol',r->>'sector',r->>'category',title,r->>'summary',s.id,link,encode(sha256(convert_to(link,'UTF8')),'hex'),moment
    where not exists(select from public.filings where document_url=link) on conflict do nothing returning id into rid;
  elsif k='event' then
   tab:='calendar_events'; field_name:='key';
   if not coalesce((r->>'key')~'^[a-z0-9_-]{1,160}$',false) then raise exception 'Event key format is invalid';end if;
   field_name:='time'; if r->>'time' is not null and r->>'time'!~'^([01][0-9]|2[0-3]):[0-5][0-9]$' then raise exception 'Time must use HH:MM';end if;
   field_name:='date'; moment:=((r->>'date')::date + coalesce(r->>'time','00:00')::time) at time zone 'Asia/Kolkata';
   field_name:='region'; if r->>'region' not in ('india','international') then raise exception 'Region must be india or international';end if;
   field_name:='importance'; if coalesce(r->>'importance','medium') not in ('high','medium','low') then raise exception 'Importance must be high, medium or low';end if;
   if exists(select from public.calendar_events e where source_id=s.id and source_event_key=r->>'key' and starts_at<>moment) then reason:='revision_requires_editor';raise exception 'Revision'; end if;
   insert into public.calendar_events(source_id,source_url,title,source_event_key,category,region,importance,starts_at,ends_at,all_day)
    select s.id,link,title,r->>'key','economy',r->>'region',coalesce(r->>'importance','medium'),moment,case when r->>'time' is null then moment+interval '1 day -1 second' end,r->>'time' is null
    where not exists(select from public.calendar_events e where e.region=r->>'region' and lower(e.title)=lower(r->>'title') and (e.starts_at at time zone 'Asia/Kolkata')::date=(r->>'date')::date) on conflict do nothing returning id into rid;
  elsif k='ipo' then
   tab:='ipos';
   if s.key<>'issues' or not coalesce(starts_with(r->>'rhp','https://www.sebi.gov.in/') and r->>'rhp' ~* '^[^[:space:]#\\]+\.pdf$',false)
    or coalesce(jsonb_array_length(r->'references'),0) not between 1 and 80 or r->>'open' is null or r->>'close' is null
    or exists(select from jsonb_array_elements(r->'references') x where not coalesce((x->>'page')::int between 1 and 10000 and length(trim(x->>'topic'))>0 and length(trim(x->>'excerpt'))>0,false)) then raise exception 'No prospectus';end if;
   insert into public.ipos(source_id,source_url,company_name,slug,segment,status,open_date,close_date,rhp_url,document_references,registrar,exchange,description,schedule_tentative)
    select s.id,link,title,r->>'slug',r->>'segment',case when (now() at time zone 'Asia/Kolkata')::date<(r->>'open')::date then 'upcoming' when (now() at time zone 'Asia/Kolkata')::date>(r->>'close')::date then 'closed' else 'open' end,
    (r->>'open')::date,(r->>'close')::date,r->>'rhp',r->'references',r->>'registrar',r->>'exchange',r->>'description',coalesce((r->>'tentative')::boolean,true)
    where not exists(select from public.ipos i where i.rhp_url=r->>'rhp' or i.source_url=link or (lower(i.company_name)=lower(r->>'title') and open_date=(r->>'open')::date)) on conflict do nothing returning id into rid;
  else raise exception 'Bad type';end if;
  if rid is null then skipped:=skipped+1;
  else changes:=changes||jsonb_build_array(jsonb_build_object('table',tab,'id',rid,'checkedAt',r->>'checkedAt','source',s.key));end if;
 end loop;
 if p_check is not false then raise sqlstate 'ZX001';end if;
 exception when sqlstate 'ZX001' then null; when others then get stacked diagnostics failure = message_text; problem:=format('Record %s, field %s: %s',pos,field_name,failure);changes:='[]';skipped:=0;end;
 insert into public.editorial_batches(action,digest,items,skipped,error_code)
 values(case when problem is not null then 'error' when p_check is not false then 'check' else 'import' end,d,changes,skipped,problem) returning id into batch;
 return jsonb_build_object('batch',batch,'checked',pos,'accepted',jsonb_array_length(changes),'skipped',skipped,'error',problem,'record',case when problem is not null then pos else null end,'field',case when problem is not null then field_name else null end,'message',problem,'digest',d);
end$$;
commit;
