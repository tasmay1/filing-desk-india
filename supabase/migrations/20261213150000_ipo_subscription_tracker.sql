-- Extend administrator-entered IPO subscription observations.
-- Public access remains controlled by the existing source permission, RLS and
-- feature-flag gates; this migration does not enable any of them.
alter table public.ipo_subscriptions
  add column small_hni_multiple numeric(14,4) check (small_hni_multiple >= 0),
  add column big_hni_multiple numeric(14,4) check (big_hni_multiple >= 0),
  add column shareholder_multiple numeric(14,4) check (shareholder_multiple >= 0),
  add column shares_offered bigint check (shares_offered >= 0),
  add column shares_bid bigint check (shares_bid >= 0),
  add column applications bigint check (applications >= 0),
  add column is_final boolean not null default false;

alter table public.ipo_subscriptions
  add constraint subscription_new_multiples_not_nan
  check ('NaN'::numeric <> all(array[small_hni_multiple,big_hni_multiple,shareholder_multiple]));
