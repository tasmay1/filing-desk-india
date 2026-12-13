begin;
alter table public.ipos add column schedule_tentative boolean not null default false,
 drop constraint ipos_status_check,
 add constraint ipos_status_check check(status in('upcoming','open','closed','allotment_awaited','allotted','listing_upcoming','listed'));
-- The hourly intake job can reconcile private offers only. Tentative dates are advisory.
create or replace function filing_private.refresh_offer_windows() returns trigger language plpgsql security invoker set search_path='' as $$
declare today date := (now() at time zone 'Asia/Kolkata')::date;
begin
 if exists(select from public.feed_jobs q join public.sources s on s.id=q.source_id where q.id=new.job_id and s.key='rbi' and q.enabled and q.kind='news') then
   with revised as (
    select id,case when today<open_date then 'upcoming' when today>close_date then 'closed' else 'open' end next_status
    from public.ipos where verified_at is null and not schedule_tentative and rhp_url is not null
     and open_date is not null and close_date is not null and source_id=(select id from public.sources where key='issues')
     and status in ('upcoming','open','closed')
   )
   update public.ipos i set status=r.next_status from revised r where i.id=r.id and i.status<>r.next_status
   and i.verified_at is null and not i.schedule_tentative and i.status in ('upcoming','open','closed');
 end if;
 return null;
end$$;
commit;
