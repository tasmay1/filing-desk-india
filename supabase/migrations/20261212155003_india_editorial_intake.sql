begin;
-- Date on an official release when no publication time is stated.
alter table public.articles add column source_day date;
insert into public.sources(key,name,homepage_url,reliability,rights_review_url) values
 ('ogd','Open Government Data Platform India','https://www.data.gov.in/','official','https://www.data.gov.in/Godl')
on conflict(key) do nothing;

-- Private research only. No publish flag, anonymous grant, AI queue or article trigger.
create table public.india_source_leads(
 source_url text primary key check(source_url ~ '^https://(www\.rbi\.org\.in/Scripts/BS_PressReleaseDisplay\.aspx\?prid=[0-9]+|www\.data\.gov\.in/catalog/[a-z0-9-]+)$'),
 source_id uuid not null references public.sources(id),
 title text not null check(char_length(trim(title)) between 1 and 600),
 source_day date not null,
 source_stamp text not null check(char_length(source_stamp) between 10 and 56),
 first_seen_at timestamptz not null default now()
);
create index india_lead_source on public.india_source_leads(source_id,source_day desc);
alter table public.india_source_leads enable row level security;
revoke all on public.india_source_leads from public,anon,authenticated,service_role;
grant select on public.india_source_leads to authenticated;
grant select,insert on public.india_source_leads to service_role;
create policy reviewer_leads on public.india_source_leads for select to authenticated using((select public.is_admin()));
-- Same lease, stop, retry and concurrency controls as the licensed public feeds.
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
 and (filing_private.source_allowed(q.source_id) or (
    s.is_enabled and s.authorization_status='approved' and s.reliability='official'
    and not s.ai_allowed and not s.public_display_allowed
    and (s.authorized_until is null or s.authorized_until>now())
    and q.kind='news' and q.format='rss' and q.interval_minutes>=60
    and (s.key,q.endpoint) in (
      ('rbi','https://www.rbi.org.in/pressreleases_rss.xml'),
      ('ogd','https://www.data.gov.in/backend/dms/v1/rss.xml')
    )
 ))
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
revoke all on function public.claim_feed_jobs() from public,anon,authenticated;
grant execute on function public.claim_feed_jobs() to service_role;
commit;
