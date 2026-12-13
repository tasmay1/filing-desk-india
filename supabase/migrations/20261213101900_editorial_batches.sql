begin;
create table public.editorial_batches(
 id uuid primary key default gen_random_uuid(), actor uuid default auth.uid() references auth.users on delete set null,
 action text not null check(action in ('check','import','rollback','error')), digest text not null,
 items jsonb not null default '[]', skipped int not null default 0, error_code text,
 created_at timestamptz not null default now(), check(jsonb_typeof(items)='array')
);
alter table public.editorial_batches enable row level security;
revoke all on public.editorial_batches from public,anon,authenticated,service_role;
grant select on public.editorial_batches to authenticated;
grant insert(action,digest,items,skipped,error_code) on public.editorial_batches to authenticated;
create policy staff_history on public.editorial_batches for select to authenticated using((select public.is_admin()));
create policy staff_records on public.editorial_batches for insert to authenticated with check((select public.is_admin()) and actor=auth.uid());
create index batch_time on public.editorial_batches(created_at desc);
create index batch_actor on public.editorial_batches(actor);
-- RLS also applies to rollback. Only an unmodified, never-verified private row from the
-- original insert transaction can be removed. No user-supplied identifiers become SQL.
do $$declare tbl text;
begin
 foreach tbl in array array['articles','filings','calendar_events','ipos'] loop
 execute format('create policy undo_new_draft on public.%1$I as restrictive for delete to authenticated using (
  (select public.is_admin()) and verified_at is null and updated_at=created_at %2$s
  and exists(select from public.editorial_batches b where b.action=''import'' and b.created_at=%1$I.created_at
   and b.id::text=current_setting(''filing.undo_batch'',true) and b.items @> jsonb_build_array(jsonb_build_object(''table'',%3$L,''id'',%1$I.id))))',
 tbl,case when tbl='articles' then 'and status=''draft'' and published_at is null' else '' end,tbl);
 execute format('grant delete on public.%I to authenticated',tbl);
 end loop;
end$$;
create function public.undo_editorial_batch(p_id uuid) returns int language plpgsql security invoker set search_path='' as $$
declare item jsonb; n int:=0; c int; changes jsonb;
begin
 if not public.is_admin() then raise exception 'Admin MFA required'; end if;
 perform pg_advisory_xact_lock(572382);
 select items into strict changes from public.editorial_batches where id=p_id and action='import';
 perform set_config('filing.undo_batch',p_id::text,true);
 for item in select value from jsonb_array_elements(changes) loop
  if item->>'table' not in ('articles','calendar_events','filings','ipos') then raise exception 'Invalid batch'; end if;
  execute format('delete from public.%I where id=$1',item->>'table') using (item->>'id')::uuid;
  get diagnostics c=row_count; n:=n+c;
 end loop;
 perform set_config('filing.undo_batch','',true);
 insert into public.editorial_batches(action,digest,skipped) values('rollback',p_id::text,jsonb_array_length(changes)-n);
 return n;
end$$;
create function public.import_editorial(p_rows jsonb,p_check boolean default true) returns jsonb language plpgsql security invoker set search_path='' as $$
declare
 r jsonb; s public.sources; k text; host text; link text; title text; tab text; rid uuid;
 batch uuid; d text:=encode(sha256(convert_to(p_rows::text,'UTF8')),'hex'); changes jsonb:='[]';
 pos int:=0; problem text; moment timestamptz; skipped int:=0; reason text;
begin
 if not public.is_admin() then raise exception 'Admin MFA required';end if;
 if p_rows is null or jsonb_typeof(p_rows)<>'array' or jsonb_array_length(p_rows) not between 1 and 500 or octet_length(p_rows::text)>1000000 then raise exception 'Invalid batch'; end if;
 perform pg_advisory_xact_lock(572382);
 if p_check is false and not exists(select from public.editorial_batches where action='check' and digest=d and actor=auth.uid() and created_at>=now()-interval '30 minutes') then raise exception 'Dry run required'; end if;
 begin
 for r in select value from jsonb_array_elements(p_rows) loop
  pos:=pos+1; rid:=null; k:=r->>'type';link:=r->>'url';title:=trim(r->>'title');reason:='invalid_record';
  if jsonb_typeof(r)<>'object' or r ?| array['status','published_at','verified_at','user_id','source_id']
   or coalesce(length(title),0) not between 1 and 200 or (r->'verified') is distinct from 'true'::jsonb
   or not coalesce((r->>'checkedAt') ~ '^[0-9]{4}-[0-9]{2}-[0-9]{2}T[0-9:]+Z$',false)
   or (r->>'checkedAt')::timestamptz>now() then raise exception 'Invalid evidence';end if;
  reason:='permission_or_host';
  select * into strict s from public.sources where key=r->>'source' and filing_private.source_allowed(id)
   and nullif(trim(authorization_reference),'') is not null for share;
  host:=split_part(s.homepage_url,'/',3);
  if link is null or length(link)>2000 or not starts_with(link,'https://'||host||'/') or link ~ '[[:space:]#\\]'
    or (s.key='pib' and link !~ '[?&]PRID=[0-9]+(&|$)') then raise exception 'Invalid host';end if;
  reason:='invalid_'||case when k in ('news','event','filing','ipo') then k else 'type' end;
  if k='news' then
   tab:='articles';
   if coalesce(length(trim(r->>'summary')),0) not between 1 and 2000 or coalesce(length(trim(r->>'impact')),0) not between 1 and 3000
    or not coalesce((r->>'category')~'^[a-z][a-z0-9-]{0,79}$',false) or (r->>'date')::date is null or (r->>'date')::date>(now() at time zone 'Asia/Kolkata')::date then raise exception 'Invalid news'; end if;
   insert into public.articles(source_id,source_url,slug,dedupe_key,headline,summary,what_happened,why_it_matters,companies,source_day,category,status,ai_generated,collected_at)
    select s.id,link,'desk-'||left(encode(sha256(convert_to(link,'UTF8')),'hex'),24),encode(sha256(convert_to(link,'UTF8')),'hex'),title,r->>'summary',coalesce(r->>'detail',r->>'summary'),r->>'impact',array_remove(array[r->>'company'],null),(r->>'date')::date,r->>'category','draft',true,now()
    where not exists(select from public.articles a where a.source_id=s.id and (a.source_url=link or (s.key='pib' and substring(a.source_url from '[?&]PRID=([0-9]+)')=substring(link from '[?&]PRID=([0-9]+)'))))
    on conflict do nothing returning id into rid;
  elsif k='filing' then
   tab:='filings';moment:=(r->>'announcedAt')::timestamptz;
   if moment is null or moment>now() or (r->>'announcedAt')!~'Z$' or coalesce(length(trim(r->>'company')),0) not between 1 and 200 or coalesce(length(trim(r->>'summary')),0) not between 1 and 2000 or nullif(trim(r->>'category'),'') is null then raise exception 'Invalid filing';end if;
   insert into public.filings(company_name,symbol,sector,category,title,summary,source_id,document_url,dedupe_key,announced_at)
    select r->>'company',r->>'symbol',r->>'sector',r->>'category',title,r->>'summary',s.id,link,encode(sha256(convert_to(link,'UTF8')),'hex'),moment
    where not exists(select from public.filings where document_url=link) on conflict do nothing returning id into rid;
  elsif k='event' then
   tab:='calendar_events';
   if not coalesce((r->>'key')~'^[a-z0-9_-]{1,160}$',false) or (r->>'time' is not null and r->>'time'!~'^([01][0-9]|2[0-3]):[0-5][0-9]$') then raise exception 'Invalid schedule';end if;
   moment:=((r->>'date')::date + coalesce(r->>'time','00:00')::time) at time zone 'Asia/Kolkata';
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
 exception when sqlstate 'ZX001' then null; when others then problem:=reason||'_'||sqlstate;changes:='[]';skipped:=0;end;
 insert into public.editorial_batches(action,digest,items,skipped,error_code)
 values(case when problem is not null then 'error' when p_check is not false then 'check' else 'import' end,d,changes,skipped,problem) returning id into batch;
 return jsonb_build_object('batch',batch,'checked',pos,'accepted',jsonb_array_length(changes),'skipped',skipped,'error',problem,'digest',d);
end$$;
revoke all on function public.import_editorial(jsonb,boolean),public.undo_editorial_batch(uuid) from public,anon,authenticated;
grant execute on function public.import_editorial(jsonb,boolean),public.undo_editorial_batch(uuid) to authenticated;
commit;
