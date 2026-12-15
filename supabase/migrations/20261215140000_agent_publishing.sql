-- Scheduled-agent intake for AI-drafted news.
-- The owner asked for hourly drafts to go live without manual imports. This adds one
-- narrow path instead of loosening the admin import or the publication trigger:
--  * filing_private.agent_import() is not exposed through the API and is executable only
--    by the database owner (the operator's direct database connection).
--  * It applies the same source, AI-permission, host, length, date and dedupe rules as
--    public.import_editorial, accepts news records only, and logs every run as an
--    'agent_import' batch.
--  * Records publish immediately only while the agent_auto_publish flag is on; otherwise
--    they stay private drafts for review. Published rows are marked published_by_agent
--    so the site can label them and the owner can find and retract them.
begin;
alter table public.editorial_batches drop constraint editorial_batches_action_check;
alter table public.editorial_batches add constraint editorial_batches_action_check
 check(action in ('check','import','rollback','error','agent_import'));
alter table public.articles add column published_by_agent boolean not null default false;
insert into public.feature_flags(key,enabled,description) values
 ('agent_auto_publish',false,'Publish AI-drafted news from the scheduled agent without manual review. Owner-approved, AI-enabled sources only; every item is labelled and can be retracted.')
 on conflict (key) do nothing;

create or replace function filing_private.check_article() returns trigger language plpgsql set search_path='' as $$
begin
 if new.status='published' and new.collected_at is not null and
  (new.verified_at is null or new.verified_at>now() or new.source_published_at is null or new.source_published_at>now()
   or not (public.is_admin()
     or (new.published_by_agent and current_user='postgres' and current_setting('filing.agent_publish',true)='on')))
 then raise exception 'Imported articles require source time, editorial verification and admin MFA'; end if;
 if new.published_by_agent and tg_op='INSERT' and current_setting('filing.agent_publish',true) is distinct from 'on' then
  raise exception 'Agent publication marker is reserved'; end if;
 return new;
end $$;

create function filing_private.agent_import(p_rows jsonb) returns jsonb language plpgsql security definer set search_path='' as $$
declare
 r jsonb; s public.sources; link text; title text; rid uuid; pos int:=0; skipped int:=0;
 changes jsonb:='[]'; errors jsonb:='[]'; field_name text; publish boolean; batch uuid; day date;
 d text:=encode(sha256(convert_to(coalesce(p_rows::text,''),'UTF8')),'hex');
begin
 if p_rows is null or jsonb_typeof(p_rows)<>'array' or jsonb_array_length(p_rows) not between 1 and 50
   or octet_length(p_rows::text)>200000 then raise exception 'Invalid batch'; end if;
 perform pg_advisory_xact_lock(572382);
 select coalesce((select enabled from public.feature_flags where key='agent_auto_publish'),false) into publish;
 for r in select value from jsonb_array_elements(p_rows) loop
  pos:=pos+1; rid:=null; field_name:='record';
  begin
   if jsonb_typeof(r)<>'object' or r->>'type' is distinct from 'news'
     or r ?| array['status','published_at','verified_at','user_id','source_id','published_by_agent'] then raise exception 'Only news records are accepted'; end if;
   if exists(select from jsonb_object_keys(r) k where k not in
     ('type','source','url','title','verified','checkedAt','summary','date','category','impact','detail','company')) then raise exception 'Unexpected field'; end if;
   link:=r->>'url'; title:=trim(r->>'title');
   field_name:='title'; if coalesce(length(title),0) not between 1 and 200 then raise exception 'Title must contain 1-200 characters'; end if;
   field_name:='verified'; if (r->'verified') is distinct from 'true'::jsonb then raise exception 'Record must be verified'; end if;
   field_name:='checkedAt';
   if not coalesce((r->>'checkedAt') ~ '^[0-9]{4}-[0-9]{2}-[0-9]{2}T[0-9]{2}:[0-9]{2}:[0-9]{2}Z$',false)
     or (r->>'checkedAt')::timestamptz>now() then raise exception 'Expected a past ISO UTC verification timestamp'; end if;
   field_name:='source';
   select * into s from public.sources where key=r->>'source' and filing_private.source_allowed(id)
    and nullif(trim(authorization_reference),'') is not null for share;
   if not found then raise exception 'Source permission is missing, pending, disabled, or expired'; end if;
   if not s.ai_allowed or nullif(trim(s.ai_reference),'') is null then raise exception 'Source permission does not authorize AI-generated news processing'; end if;
   if s.key='fed' then raise exception 'Fed permission does not cover editorial summaries'; end if;
   field_name:='url';
   if link is null or length(link)>2000 or not starts_with(link,'https://'||split_part(s.homepage_url,'/',3)||'/') or link ~ '[[:space:]#\\]'
     or (s.key='pib' and link !~ '[?&]PRID=[0-9]+(&|$)') then raise exception 'URL must use the approved source host and format'; end if;
   field_name:='summary'; if coalesce(length(trim(r->>'summary')),0) not between 1 and 2000 then raise exception 'Summary must contain 1-2000 characters'; end if;
   field_name:='impact'; if coalesce(length(trim(r->>'impact')),0) not between 1 and 3000 then raise exception 'Impact must contain 1-3000 characters'; end if;
   field_name:='detail'; if r->>'detail' is not null and length(r->>'detail')>3000 then raise exception 'Detail must be at most 3000 characters'; end if;
   field_name:='company'; if r->>'company' is not null and length(trim(r->>'company')) not between 1 and 200 then raise exception 'Company must contain 1-200 characters'; end if;
   field_name:='category'; if not coalesce((r->>'category')~'^[a-z][a-z0-9_-]{1,79}$',false) then raise exception 'Invalid category'; end if;
   field_name:='date'; day:=(r->>'date')::date;
   if day is null or day>(now() at time zone 'Asia/Kolkata')::date then raise exception 'Date is invalid or in the future'; end if;
   if exists(select from public.articles a where a.source_id=s.id and (a.source_url=link
      or (s.key='pib' and substring(a.source_url from '[?&]PRID=([0-9]+)')=substring(link from '[?&]PRID=([0-9]+)')))) then
    skipped:=skipped+1;
   else
    perform set_config('filing.agent_publish',case when publish then 'on' else 'off' end,true);
    insert into public.articles(source_id,source_url,slug,dedupe_key,headline,summary,what_happened,why_it_matters,companies,
      source_day,category,status,published_at,ai_generated,collected_at,verified_at,source_published_at,published_by_agent)
     values(s.id,link,'desk-'||left(encode(sha256(convert_to(link,'UTF8')),'hex'),24),encode(sha256(convert_to(link,'UTF8')),'hex'),
      title,r->>'summary',coalesce(r->>'detail',r->>'summary'),r->>'impact',array_remove(array[r->>'company'],null),
      day,r->>'category',case when publish then 'published' else 'draft' end,case when publish then now() end,true,now(),
      (r->>'checkedAt')::timestamptz,least(day::timestamp at time zone 'Asia/Kolkata',now()),publish)
     on conflict do nothing returning id into rid;
    perform set_config('filing.agent_publish','off',true);
    if rid is null then skipped:=skipped+1;
    else changes:=changes||jsonb_build_array(jsonb_build_object('table','articles','id',rid,'checkedAt',r->>'checkedAt',
      'source',s.key,'published',publish)); end if;
   end if;
  exception when others then
   perform set_config('filing.agent_publish','off',true);
   errors:=errors||jsonb_build_array(jsonb_build_object('record',pos,'field',field_name,'message',sqlerrm));
  end;
 end loop;
 insert into public.editorial_batches(actor,action,digest,items,skipped,error_code)
  values(null,'agent_import',d,changes,skipped,case when jsonb_array_length(errors)>0 then left(errors::text,2000) end)
  returning id into batch;
 return jsonb_build_object('batch',batch,'checked',pos,'accepted',jsonb_array_length(changes),'published',
  case when publish then jsonb_array_length(changes) else 0 end,'skipped',skipped,'errors',errors);
end $$;
revoke all on function filing_private.agent_import(jsonb) from public,anon,authenticated,service_role;
commit;
