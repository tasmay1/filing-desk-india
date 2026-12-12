begin;
alter table public.feed_jobs drop constraint feed_jobs_check,drop constraint feed_jobs_format_check;
alter table public.feed_jobs add constraint feed_jobs_format_check check(
 (kind='news' and format in ('rss','atom','json')) or format='json'
 or (kind='calendar' and format='ics' and interval_minutes>=1440 and endpoint='https://www.bls.gov/schedule/news_release/bls.ics')
);
-- Reconcile private date windows on an existing hourly claim. No inference of allotment, trading or listing.
create function filing_private.refresh_offer_windows() returns trigger language plpgsql security invoker set search_path='' as $$
declare today date := (now() at time zone 'Asia/Kolkata')::date;
begin
 if exists(select from public.feed_jobs q join public.sources s on s.id=q.source_id where q.id=new.job_id and s.key='rbi' and q.enabled and q.kind='news') then
   update public.ipos i
   set status=case when today>close_date then 'closed' else 'open' end
   where verified_at is null and rhp_url is not null and open_date<=today and close_date is not null
   and source_id=(select id from public.sources where key='issues')
   and (status='upcoming' or (status='open' and today>close_date));
 end if;
 return null;
end$$;
revoke all on function filing_private.refresh_offer_windows() from public,anon,authenticated;
create trigger refresh_offer_windows after insert on public.ingestion_runs for each row execute function filing_private.refresh_offer_windows();
commit;
