begin;
alter table public.calendar_events add column all_day boolean not null default false;
-- Existing policies and grants continue to protect verified records.
alter table public.ipos add column document_references jsonb not null default '[]'
  check (jsonb_typeof(document_references)='array' and jsonb_array_length(document_references)<=80);
alter table public.filings add column document_references jsonb not null default '[]'
  check (jsonb_typeof(document_references)='array' and jsonb_array_length(document_references)<=80);
-- Internal observations have no read grant for visitors. A later licence review
-- must precede any public listing performance publication.
create table public.listing_observations(
  id uuid primary key default gen_random_uuid(),
  ipo_id uuid not null references public.ipos(id) on delete cascade,
  source_id uuid not null references public.sources(id),
  source_url text not null check(source_url ~ '^https://[^[:space:]]+$'),
  exchange text not null check(exchange in ('NSE','BSE')),
  observed_at timestamptz not null,
  issue_price numeric(14,2) not null check(issue_price>0 and issue_price<>'NaN'::numeric),
  listing_price numeric(14,2) not null check(listing_price>0 and listing_price<>'NaN'::numeric),
  verified_at timestamptz,
  unique(ipo_id,exchange,source_id)
);
alter table public.listing_observations enable row level security;
revoke all on public.listing_observations from public,anon,authenticated;
grant select,insert,update,delete on public.listing_observations to authenticated;
create policy editor_listing on public.listing_observations for all to authenticated
 using ((select public.is_admin())) with check ((select public.is_admin()));
create index listing_source on public.listing_observations(source_id);
commit;
