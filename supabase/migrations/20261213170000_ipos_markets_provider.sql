begin;
alter table public.sources
  add column ipo_catalog_rights text,
  add column ipo_subscription_rights text,
  add column ipo_history_rights text,
  add column ipo_mobile_rights text;
insert into public.sources (key,name,homepage_url,rights_review_url,reliability,authorization_reference,min_interval_minutes)
values ('ipos_markets','ipos.markets','https://ipos.markets','https://ipos.markets/api-docs','licensed',
        'MIT-licensed curation. Commercial redistribution, automated collection and storage scope for upstream data require confirmation.',5)
on conflict (key) do nothing;

create function filing_private.ipos_markets_allowed(source uuid, scope text)
returns boolean language sql stable security definer set search_path='' as $$
  select exists (
    select from public.sources s where s.id=source and s.key='ipos_markets'
      and filing_private.source_allowed(s.id)
      and nullif(btrim(s.ipo_catalog_rights),'') is not null
      and nullif(btrim(s.ipo_mobile_rights),'') is not null
      and (scope='catalog' or (scope='subscriptions' and nullif(btrim(s.ipo_subscription_rights),'') is not null))
      and (scope <> 'subscriptions' or nullif(btrim(s.ipo_history_rights),'') is not null)
  )
$$;
revoke all on function filing_private.ipos_markets_allowed(uuid,text) from public,anon,authenticated;
grant execute on function filing_private.ipos_markets_allowed(uuid,text) to anon,authenticated,service_role;

alter table public.ipos add column ipo_provider_key text unique
  check (ipo_provider_key ~ '^[a-z0-9]+(-[a-z0-9]+)*$');
alter table public.ipo_subscriptions
  add column subscription_basis text check (subscription_basis in ('exact','lower_bound','bids_only')),
  add column lower_bound_multiple numeric(14,4)
    check (lower_bound_multiple >= 0 and lower_bound_multiple <> 'NaN'::numeric),
  add constraint subscription_basis_totals check (
    subscription_basis is null or (
      (total_multiple is null or subscription_basis='exact')
      and (lower_bound_multiple is null or subscription_basis='lower_bound')
    )
  );

-- Provider rights augment the existing permission model. Manually entered subscriptions remain private.
alter policy public_ipo on public.ipos using (
  verified_at<=now() and filing_private.source_allowed(source_id)
  and (ipo_provider_key is null or filing_private.ipos_markets_allowed(source_id,'catalog'))
);
create policy ipos_markets_subscription_read on public.ipo_subscriptions
  for select to anon,authenticated using (
    verified_at<=now() and observed_at<=now() and subscription_basis is not null
    and filing_private.ipos_markets_allowed(source_id,'subscriptions')
    and exists (select 1 from public.ipos i where i.id=ipo_id and i.ipo_provider_key is not null)
  );

create function public.ipos_markets_public_subscription_status()
returns boolean language sql stable security definer set search_path='' as $$
  select exists (select from public.sources s where s.key='ipos_markets'
    and filing_private.ipos_markets_allowed(s.id,'subscriptions'))
$$;
revoke all on function public.ipos_markets_public_subscription_status() from public,anon,authenticated;
grant execute on function public.ipos_markets_public_subscription_status() to anon,authenticated;
create function public.ipos_markets_mobile_status()
returns boolean language sql stable security definer set search_path='' as $$
  select exists (select from public.sources s where s.key='ipos_markets'
    and filing_private.ipos_markets_allowed(s.id,'catalog')
    and nullif(btrim(s.ipo_mobile_rights),'') is not null)
$$;
revoke all on function public.ipos_markets_mobile_status() from public,anon,authenticated;
grant execute on function public.ipos_markets_mobile_status() to anon,authenticated;

create view public.ipo_subscription_latest with (security_invoker=true) as
  select distinct on (s.ipo_id) s.*, jsonb_build_object(
    'slug',i.slug,'company_name',i.company_name,'segment',i.segment,'status',i.status,'open_date',i.open_date
  ) as ipo
  from public.ipo_subscriptions s join public.ipos i on i.id=s.ipo_id
  order by s.ipo_id,s.observed_at desc,s.id;
revoke all on public.ipo_subscription_latest from public,anon,authenticated;
grant select on public.ipo_subscription_latest to anon,authenticated;

create table public.ipos_markets_sync (
  singleton boolean primary key default true check(singleton),
  lease uuid,
  lease_until timestamptz,
  next_attempt timestamptz not null default '-infinity',
  catalog_at timestamptz,
  failures integer not null default 0
);
alter table public.ipos_markets_sync enable row level security;
revoke all on public.ipos_markets_sync from public,anon,authenticated;
grant select,update on public.ipos_markets_sync to service_role;
insert into public.ipos_markets_sync default values;

create function public.claim_ipos_markets()
returns table (lease uuid, catalog_due boolean, subscriptions_allowed boolean)
language plpgsql security invoker set search_path='' as $$
declare src public.sources; job public.ipos_markets_sync;
begin
  select s.* into src from public.sources s where s.key='ipos_markets';
  if not filing_private.ipos_markets_allowed(src.id,'catalog') then return; end if;
  update public.ipos_markets_sync q
    set lease=gen_random_uuid(),lease_until=now()+interval '4 minutes',
        next_attempt=now()+make_interval(mins=>greatest(5,src.min_interval_minutes))
    where q.next_attempt<=now() and (q.lease_until is null or q.lease_until<=now())
    returning q.* into job;
  if not found then return; end if;
  return query select job.lease,
    (job.catalog_at is null or job.catalog_at<now()-interval '55 minutes'),
    filing_private.ipos_markets_allowed(src.id,'subscriptions');
end $$;

create function public.finish_ipos_markets(p_lease uuid, p_catalog jsonb, p_snapshots jsonb,
                                            p_retry_seconds integer default null)
returns boolean language plpgsql security invoker set search_path='' as $$
declare src public.sources; job public.ipos_markets_sync;
begin
  select q.* into job from public.ipos_markets_sync q
    where q.lease=p_lease and q.lease_until>now() for update;
  if not found then return false; end if;
  select s.* into src from public.sources s where s.key='ipos_markets' for share;
  if not filing_private.ipos_markets_allowed(src.id,'catalog') then return false; end if;
  if p_retry_seconds is not null then
    update public.ipos_markets_sync set lease=null,lease_until=null,failures=failures+1,
      next_attempt=greatest(next_attempt,now()+make_interval(secs=>greatest(
        least(86400,p_retry_seconds),least(3600,300*2^least(failures,4))::int
      ))) where singleton;
    return true;
  end if;
  if coalesce(jsonb_array_length(p_catalog),0)>200 or coalesce(jsonb_array_length(p_snapshots),0)>40 then
    raise exception 'Invalid provider batch size';
  end if;

  insert into public.ipos as i (
    slug,ipo_provider_key,company_name,segment,status,exchange,open_date,close_date,
    allotment_date,listing_date,price_low,price_high,lot_size,issue_size_rupees,
    schedule_tentative,source_id,source_url,verified_at
  )
  select r.slug,r.slug,r.company_name,r.segment,r.status,r.exchange,r.open_date,r.close_date,
    r.allotment_date,r.listing_date,r.price_low,r.price_high,r.lot_size,r.issue_size_rupees,
    r.schedule_tentative,src.id,'https://ipos.markets/ipo/'||r.slug,r.verified_at
  from jsonb_populate_recordset(null::public.ipos,p_catalog) r
  where r.verified_at<=now()
    and not exists (
      select from public.ipos existing
      where existing.source_id<>src.id and existing.segment=r.segment
        and existing.open_date=r.open_date
        and regexp_replace(lower(existing.company_name),'[^a-z0-9]','','g')
          =regexp_replace(lower(r.company_name),'[^a-z0-9]','','g')
    )
  on conflict (slug) do update set
    company_name=excluded.company_name,segment=excluded.segment,status=excluded.status,
    exchange=coalesce(excluded.exchange,i.exchange),open_date=coalesce(excluded.open_date,i.open_date),
    close_date=coalesce(excluded.close_date,i.close_date),
    allotment_date=excluded.allotment_date,listing_date=excluded.listing_date,
    price_low=excluded.price_low,price_high=excluded.price_high,lot_size=coalesce(excluded.lot_size,i.lot_size),
    issue_size_rupees=coalesce(excluded.issue_size_rupees,i.issue_size_rupees),
    schedule_tentative=excluded.schedule_tentative,verified_at=excluded.verified_at
  where i.source_id=src.id and i.ipo_provider_key=excluded.ipo_provider_key
    and i.verified_at<excluded.verified_at;

  if filing_private.ipos_markets_allowed(src.id,'subscriptions') then
    insert into public.ipo_subscriptions as s (ipo_id,source_id,source_url,observed_at,verified_at,
      total_multiple,qib_multiple,nii_multiple,retail_multiple,small_hni_multiple,big_hni_multiple,
      employee_multiple,shareholder_multiple,shares_offered,shares_bid,is_final,subscription_basis,lower_bound_multiple)
    select i.id,src.id,'https://ipos.markets/ipo/'||i.ipo_provider_key,r.observed_at,now(),
      r.total_multiple,r.qib_multiple,r.nii_multiple,r.retail_multiple,r.small_hni_multiple,r.big_hni_multiple,
      r.employee_multiple,r.shareholder_multiple,r.shares_offered,r.shares_bid,r.is_final,r.subscription_basis,r.lower_bound_multiple
    from jsonb_to_recordset(p_snapshots) r(slug text, observed_at timestamptz,
      total_multiple numeric,qib_multiple numeric,nii_multiple numeric,retail_multiple numeric,
      small_hni_multiple numeric,big_hni_multiple numeric,employee_multiple numeric,shareholder_multiple numeric,
      shares_offered bigint,shares_bid bigint,is_final boolean,subscription_basis text,lower_bound_multiple numeric)
    join public.ipos i on i.ipo_provider_key=r.slug and i.source_id=src.id
    where r.observed_at<=now() and (r.observed_at at time zone 'Asia/Kolkata')::date>=i.open_date
    on conflict (ipo_id,source_id,observed_at) do update
      set is_final=true where excluded.is_final and not s.is_final;
  end if;

  update public.ipos_markets_sync set lease=null,lease_until=null,failures=0,
    catalog_at=case when p_catalog is null then catalog_at else now() end where singleton;
  return true;
end $$;
revoke all on function public.claim_ipos_markets(),public.finish_ipos_markets(uuid,jsonb,jsonb,integer) from public,anon,authenticated;
grant execute on function public.claim_ipos_markets(),public.finish_ipos_markets(uuid,jsonb,jsonb,integer) to service_role;
commit;
