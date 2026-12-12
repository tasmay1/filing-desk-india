begin;
-- Privileged lookups stay outside the exposed schema. Roles alone never grant admin access.
create function filing_private.at_aal2() returns boolean language sql stable security definer set search_path='' as $$
 select coalesce(nullif(current_setting('request.jwt.claims',true),'')::jsonb->>'aal'='aal2',false)
 and exists(select from auth.sessions where user_id=auth.uid() and id::text=nullif(current_setting('request.jwt.claims',true),'')::jsonb->>'session_id')
$$;
create function filing_private.admin_session() returns boolean language sql stable security definer set search_path='' as $$
 select filing_private.at_aal2() and exists(select from public.user_roles where user_id=auth.uid() and role='admin')
$$;
create or replace function public.is_admin() returns boolean language sql stable security invoker set search_path='' as $$
 select filing_private.admin_session()
$$;
create function filing_private.erase_self() returns void language plpgsql security definer set search_path='' as $$
begin
 if auth.uid() is null or (exists(select from public.user_roles where user_id=auth.uid() and role='admin') and not filing_private.at_aal2())
 then raise exception 'A verified session is required'; end if;
 delete from auth.users where id=auth.uid();
end $$;
create or replace function public.delete_my_account() returns void language sql security invoker set search_path='' as $$
 select filing_private.erase_self()
$$;
revoke all on function filing_private.at_aal2(),filing_private.admin_session(),filing_private.erase_self() from public,anon,authenticated;
grant execute on function filing_private.admin_session(),filing_private.erase_self() to authenticated;
alter policy public_source on public.sources to anon;
-- public_display_allowed already records commercial permission. Keep AI rights distinct.
alter table public.sources add column ai_allowed boolean not null default false,
 add column ai_reference text, add column min_interval_minutes integer not null default 15 check(min_interval_minutes between 5 and 1440),
 add column last_success_at timestamptz,add column last_attempt_at timestamptz,
 add check(not ai_allowed or (authorization_status='approved' and nullif(trim(ai_reference),'') is not null));
alter table public.articles add column source_published_at timestamptz,add column collected_at timestamptz,
 add column ai_generated boolean not null default false,add column importance text check(importance in ('low','medium','high')),
 add column verified_at timestamptz;
create function filing_private.check_article() returns trigger language plpgsql set search_path='' as $$
begin
 if new.status='published' and new.collected_at is not null and
  (new.verified_at is null or new.verified_at>now() or new.source_published_at is null or new.source_published_at>now() or not public.is_admin())
 then raise exception 'Imported articles require source time, editorial verification and admin MFA'; end if;
 return new;
end $$;
create trigger verify_article before insert or update on public.articles for each row execute function filing_private.check_article();
insert into public.feature_flags values
 ('ipo_subscriptions',false,'Requires separate public subscription data rights.'),
 ('implied_listing',false,'Requires regulatory review.'),('recommendations',false,'Regulated advice is disabled.');
alter table public.feature_flags add check(not enabled or key not in ('ipo_subscriptions','implied_listing','recommendations'));
alter policy public_subscriptions on public.ipo_subscriptions using(false);
insert into public.site_settings(key,value) values
 ('operations','{"collect":false,"ai":false,"monthly_calls":0,"monthly_inr":0,"ads_home":false,"ads_news":false}');
create function filing_private.log_controls() returns trigger language plpgsql security definer set search_path='' as $$
begin
 insert into public.audit_logs(actor_id,action,target) values(auth.uid(),tg_table_name||'.'||lower(tg_op),coalesce(to_jsonb(new)->>'key',to_jsonb(new)->>'user_id',to_jsonb(old)->>'user_id',to_jsonb(new)->>'id',to_jsonb(old)->>'id','control'));
 return null;
end $$;
create trigger audit_settings after update on public.site_settings for each row execute function filing_private.log_controls();
create trigger audit_roles after insert or update or delete on public.user_roles for each row execute function filing_private.log_controls();
create trigger audit_expenses after insert or update or delete on public.cost_entries for each row execute function filing_private.log_controls();
revoke all on function filing_private.check_article(),filing_private.log_controls() from public,anon,authenticated;

alter table public.feed_jobs alter interval_minutes set default 15, add column format text not null default 'json' check(format in ('rss','atom','json')),
 add column last_success_at timestamptz,add column lease_id uuid, add check(kind='news' or format='json');
update public.feed_jobs set interval_minutes=15 where interval_minutes<5;
alter table public.feed_jobs add check(interval_minutes>=5);
create index run_job on public.ingestion_runs(job_id,started_at desc);
create unique index one_active_lease on public.feed_jobs(source_id) where lease_id is not null;
-- Only the service role can invoke these operations. Serialize short claims, never network I/O.
create or replace function public.claim_feed_jobs() returns setof public.feed_jobs language plpgsql security invoker set search_path='' as $$
declare j public.feed_jobs;
begin
 if not pg_try_advisory_xact_lock(572381) then return; end if;
 if not exists(select from public.site_settings where key='operations' and value->>'collect'='true') then return; end if;
 update public.ingestion_runs r set status='failed',finished_at=now(),error_code='LEASE_EXPIRED'
 from public.feed_jobs q where r.id=q.lease_id and q.lease_until<now() and r.status='running';
 update public.feed_jobs set failures=failures+1,enabled=enabled and failures<4,last_error='LEASE_EXPIRED',
 lease_id=null,lease_until=null,next_run_at=now()+make_interval(mins=>least(1440,interval_minutes*(2^least(failures+1,10))::int))
 where lease_until<now();
 for j in select q.* from public.feed_jobs q join public.sources s on s.id=q.source_id
 where q.enabled and q.next_run_at<=now() and q.lease_until is null and q.kind<>'subscriptions'
 and filing_private.source_allowed(q.source_id)
 and (s.last_attempt_at is null or s.last_attempt_at+make_interval(mins=>s.min_interval_minutes)<=now())
 and not exists(select from public.feed_jobs b where b.source_id=q.source_id and b.lease_id is not null)
 order by q.next_run_at,q.id for update of q skip locked limit 9 loop
  if exists(select from public.feed_jobs where source_id=j.source_id and lease_id is not null) then continue;end if;
  if (select count(*) from public.feed_jobs where lease_id is not null)>=3 then exit; end if;
  update public.sources set last_attempt_at=now() where id=j.source_id;
  update public.feed_jobs set lease_id=gen_random_uuid(),lease_until=now()+interval '4 minutes' where id=j.id returning * into j;
  insert into public.ingestion_runs(id,job_id,status,attempt) values(j.lease_id,j.id,'running',j.failures+1);
  return next j;
 end loop;
end $$;
create function public.finish_feed(p_lease uuid,p_error text) returns boolean language plpgsql security invoker set search_path='' as $$
declare j public.feed_jobs;
begin
 select * into j from public.feed_jobs where lease_id=p_lease and lease_until>now() for update;
 if not found then return false; end if;
 update public.feed_jobs set lease_id=null,lease_until=null,
 last_success_at=case when p_error is null then now() else last_success_at end,
 last_error=left(p_error,64),failures=case when p_error is null then 0 else failures+1 end,
 enabled=enabled and (p_error is null or failures<4),
 next_run_at=now()+make_interval(mins=>least(1440,interval_minutes*(case when p_error is null then 1 else (2^least(failures+1,10))::int end)))
 where id=j.id;
 if p_error is null then update public.sources set last_success_at=now() where id=j.source_id;end if;
 update public.ingestion_runs set status=case when p_error is null then 'succeeded' else 'failed' end,
 error_code=left(p_error,64),finished_at=now() where id=p_lease;
 return true;
end $$;
create table public.ai_usage(
 article_id uuid primary key references public.articles(id) on delete cascade,
 state text not null default 'reserved' check(state in ('reserved','drafted','failed')),
 model text not null, reserved_inr numeric(10,4) not null check(reserved_inr>=0),
 input_tokens int,output_tokens int,created_at timestamptz not null default now());
create index ai_time on public.ai_usage(created_at);
alter table public.ai_usage enable row level security;
revoke all on public.ai_usage from public,anon,authenticated;
grant select on public.ai_usage to authenticated;
create policy admin_ai on public.ai_usage for select to authenticated using((select public.is_admin()));
grant select,insert,update on public.ai_usage to service_role;
create function public.reserve_draft(p_id uuid,p_model text,p_inr numeric) returns boolean language plpgsql security invoker set search_path='' as $$
declare limits jsonb; d date:=(now() at time zone 'Asia/Kolkata')::date; count_day int;count_month int;spent numeric;
begin
 perform pg_advisory_xact_lock(572382);
 select value into limits from public.site_settings where key='operations' for share;
 if limits->>'ai' is distinct from 'true' or limits->>'collect' is distinct from 'true' or p_inr<0 or p_inr>1500 or p_model not in ('gemini-3.1-flash-lite','gemini-3.5-flash-lite') then return false;end if;
 if not exists(select from public.articles a join public.sources s on s.id=a.source_id
 where a.id=p_id and a.status='draft' and a.collected_at is not null and s.ai_allowed and filing_private.source_allowed(s.id)) then return false; end if;
 select count(*)filter(where created_at>=d::timestamp at time zone 'Asia/Kolkata'),count(*),coalesce(sum(reserved_inr),0)
 into count_day,count_month,spent from public.ai_usage where created_at>=date_trunc('month',d::timestamp) at time zone 'Asia/Kolkata';
 if count_day>=50 or count_month>=coalesce((limits->>'monthly_calls')::int,0) or spent+p_inr>least(1500,coalesce((limits->>'monthly_inr')::numeric,0)) then return false;end if;
 insert into public.ai_usage(article_id,model,reserved_inr) values(p_id,p_model,p_inr) on conflict do nothing;
 return found;
end $$;
revoke all on function public.finish_feed(uuid,text),public.claim_feed_jobs(),public.reserve_draft(uuid,text,numeric) from public,anon,authenticated;
grant execute on function public.finish_feed(uuid,text),public.claim_feed_jobs(),public.reserve_draft(uuid,text,numeric) to service_role;

create function filing_private.db_size() returns bigint language plpgsql stable security definer set search_path='' as $$
begin
 if not filing_private.admin_session() then raise exception 'Admin MFA required';end if;
 return pg_database_size(current_database());
end $$;
create function public.storage_bytes() returns bigint language sql stable security invoker set search_path='' as $$ select filing_private.db_size() $$;
revoke all on function filing_private.db_size(),public.storage_bytes() from public,anon,authenticated;
grant execute on function filing_private.db_size(),public.storage_bytes() to authenticated;
-- Supabase may grant default function privileges explicitly. Remove inherited excess.
revoke all on function public.delete_my_account(), public.is_admin() from public,anon;
revoke all on function public.delete_my_account() from service_role;
create index article_source on public.articles(source_id);
create index ipo_source on public.ipos(source_id);
create index ipo_sub_source on public.ipo_subscriptions(source_id);
create index filing_source on public.filings(source_id);
create index event_source on public.calendar_events(source_id);
create index market_source on public.market_quotes(source_id);
create index log_actor on public.audit_logs(actor_id);
create index revision_editor on public.article_revisions(editor_id);
create index revision_article on public.article_revisions(article_id);
create index saved_article on public.saved_articles(article_id);
create index tracked_ipo on public.tracked_ipos(ipo_id);
commit;
