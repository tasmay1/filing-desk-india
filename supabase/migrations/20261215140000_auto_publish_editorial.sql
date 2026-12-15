-- Optional automatic publication of verified AI-written news from explicitly opted-in sources.
-- Off by default at two levels: the auto_publish feature flag and each source's auto_publish column.
-- Only the service role (server job) can call the function. The admin MFA review path is unchanged.
begin;
insert into public.feature_flags(key,enabled,description) values
 ('auto_publish',false,'Publishes verified AI-written news from opted-in sources immediately, without editorial review. Owner decision only.')
on conflict(key) do nothing;
alter table public.sources add column auto_publish boolean not null default false,
 add constraint auto_publish_requires_ai check(not auto_publish or ai_allowed);
alter table public.editorial_batches drop constraint editorial_batches_action_check,
 add constraint editorial_batches_action_check check(action in ('check','import','rollback','error','auto_publish'));

-- True only inside a service-role request while both switches are on for an allowed source.
create function filing_private.auto_publish_allowed(p_source uuid) returns boolean language sql stable security definer set search_path='' as $$
 select coalesce(nullif(current_setting('request.jwt.claims',true),'')::jsonb->>'role','')='service_role'
  and exists(select from public.feature_flags where key='auto_publish' and enabled)
  and exists(select from public.sources s where s.id=p_source and s.auto_publish and s.ai_allowed
   and nullif(trim(s.ai_reference),'') is not null and nullif(trim(s.authorization_reference),'') is not null
   and filing_private.source_allowed(s.id))
$$;
revoke all on function filing_private.auto_publish_allowed(uuid) from public,anon;
-- The article trigger runs as the caller. The function returns false outside service-role requests.
grant execute on function filing_private.auto_publish_allowed(uuid) to authenticated,service_role;

create or replace function filing_private.check_article() returns trigger language plpgsql set search_path='' as $$
begin
 if new.status='published' and new.collected_at is not null and
  (new.verified_at is null or new.verified_at>now() or new.source_published_at is null or new.source_published_at>now()
   or not (public.is_admin() or filing_private.auto_publish_allowed(new.source_id)))
 then raise exception 'Imported articles require source time, editorial verification and admin MFA'; end if;
 return new;
end $$;

create function public.auto_publish_editorial(p_rows jsonb) returns jsonb language plpgsql security definer set search_path='' as $$
declare
 r jsonb; s public.sources; link text; title text; rid uuid; batch uuid; pos int:=0; field_name text; skipped int:=0;
 d text:=encode(sha256(convert_to(coalesce(p_rows::text,''),'UTF8')),'hex'); changes jsonb:='[]'; problem text; failure text;
 today date:=(now() at time zone 'Asia/Kolkata')::date;
begin
 if coalesce(nullif(current_setting('request.jwt.claims',true),'')::jsonb->>'role','')<>'service_role' then raise exception 'Service role required'; end if;
 if not exists(select from public.feature_flags where key='auto_publish' and enabled) then raise exception 'Automatic publication is switched off'; end if;
 if p_rows is null or jsonb_typeof(p_rows)<>'array' or jsonb_array_length(p_rows) not between 1 and 50 or octet_length(p_rows::text)>200000 then raise exception 'Invalid batch'; end if;
 perform pg_advisory_xact_lock(572382);
 begin
 for r in select value from jsonb_array_elements(p_rows) loop
  pos:=pos+1; rid:=null; field_name:='record'; link:=r->>'url'; title:=trim(r->>'title');
  if jsonb_typeof(r)<>'object' or r ?| array['status','published_at','verified_at','user_id','source_id'] then raise exception 'Object contains forbidden or invalid fields';end if;
  field_name:='type'; if r->>'type' is distinct from 'news' then raise exception 'Only news records can be published automatically';end if;
  field_name:='title'; if coalesce(length(title),0) not between 1 and 200 then raise exception 'Title must contain 1–200 characters';end if;
  field_name:='verified'; if (r->'verified') is distinct from 'true'::jsonb then raise exception 'Record must be verified';end if;
  field_name:='checkedAt'; if not coalesce((r->>'checkedAt') ~ '^[0-9]{4}-[0-9]{2}-[0-9]{2}T[0-9:]+Z$',false) then raise exception 'Expected an ISO UTC verification timestamp';end if;
  if (r->>'checkedAt')::timestamptz>now() or (r->>'checkedAt')::timestamptz<now()-interval '24 hours' then raise exception 'Verification must be within the last 24 hours';end if;
  field_name:='source';
  select * into s from public.sources where key=r->>'source' for share;
  if not found or not filing_private.auto_publish_allowed(s.id) then raise exception 'Source is not approved for automatic publication';end if;
  if s.key='fed' then raise exception 'Fed news is outside the approved scope';end if;
  field_name:='url';
  if link is null or length(link)>2000 or not starts_with(link,'https://'||split_part(s.homepage_url,'/',3)||'/') or link ~ '[[:space:]#\\]'
    or (s.key='pib' and link !~ '[?&]PRID=[0-9]+(&|$)') then raise exception 'URL must use the approved source host and format';end if;
  field_name:='summary'; if coalesce(length(trim(r->>'summary')),0) not between 1 and 2000 then raise exception 'Summary must contain 1–2000 characters';end if;
  field_name:='impact'; if coalesce(length(trim(r->>'impact')),0) not between 1 and 3000 then raise exception 'Impact must contain 1–3000 characters';end if;
  field_name:='category'; if not coalesce((r->>'category')~'^[a-z][a-z0-9_-]{1,79}$',false) then raise exception 'Category must use 2–80 lowercase letters, digits, hyphens or underscores and start with a letter';end if;
  field_name:='date'; if (r->>'date')::date is null or (r->>'date')::date>today then raise exception 'Date is invalid or in the future';end if;
  field_name:='detail'; if r->>'detail' is not null and length(r->>'detail')>3000 then raise exception 'Detail must be at most 3000 characters';end if;
  field_name:='company'; if r->>'company' is not null and length(trim(r->>'company')) not between 1 and 200 then raise exception 'Company must contain 1–200 characters';end if;
  insert into public.articles(source_id,source_url,slug,dedupe_key,headline,summary,what_happened,why_it_matters,companies,source_day,category,
    status,ai_generated,collected_at,verified_at,source_published_at,published_at)
   select s.id,link,'desk-'||left(encode(sha256(convert_to(link,'UTF8')),'hex'),24),encode(sha256(convert_to(link,'UTF8')),'hex'),title,r->>'summary',
    coalesce(r->>'detail',r->>'summary'),r->>'impact',array_remove(array[r->>'company'],null),(r->>'date')::date,r->>'category',
    'published',true,now(),(r->>'checkedAt')::timestamptz,least(((r->>'date')::date::timestamp at time zone 'Asia/Kolkata'),now()),now()
   where not exists(select from public.articles a where a.source_id=s.id and (a.source_url=link or (s.key='pib' and substring(a.source_url from '[?&]PRID=([0-9]+)')=substring(link from '[?&]PRID=([0-9]+)'))))
   on conflict do nothing returning id into rid;
  if rid is null then skipped:=skipped+1;
  else changes:=changes||jsonb_build_array(jsonb_build_object('table','articles','id',rid,'checkedAt',r->>'checkedAt','source',s.key)); end if;
 end loop;
 exception when others then get stacked diagnostics failure=message_text; problem:=format('Record %s, field %s: %s',pos,field_name,failure); changes:='[]'; skipped:=0; end;
 insert into public.editorial_batches(actor,action,digest,items,skipped,error_code)
  values(null,case when problem is null then 'auto_publish' else 'error' end,d,changes,skipped,problem) returning id into batch;
 return jsonb_build_object('batch',batch,'checked',pos,'published',jsonb_array_length(changes),'skipped',skipped,'error',problem,
  'record',case when problem is not null then pos end,'field',case when problem is not null then field_name end,
  'slugs',(select coalesce(jsonb_agg(a.slug),'[]') from public.articles a where a.id in (select (x->>'id')::uuid from jsonb_array_elements(changes) x)));
end$$;
revoke all on function public.auto_publish_editorial(jsonb) from public,anon,authenticated;
grant execute on function public.auto_publish_editorial(jsonb) to service_role;
commit;
