begin;
-- A provider's permission and a recorded verification are both required for display.
alter table public.market_quotes
  add column created_at timestamptz not null default now(),
  add column updated_at timestamptz not null default now(),
  add column verified_at timestamptz;
-- Previously public observations require review before re-publication.
alter policy public_quote on public.market_quotes using
 (observed_at<=now() and verified_at<=now() and filing_private.source_allowed(source_id));
grant insert,update on public.market_quotes to authenticated;
create policy admin_write on public.market_quotes for all to authenticated
using ((select public.is_admin())) with check ((select public.is_admin()));
create trigger touch before update on public.market_quotes for each row execute function filing_private.touch();
create trigger audit_content before insert or update on public.market_quotes for each row execute function filing_private.audit_content();
alter table public.feed_jobs drop constraint feed_jobs_kind_check,
 add constraint feed_jobs_kind_check check(kind in ('news','ipos','filings','calendar','subscriptions','quotes'));
create index quotes_observed on public.market_quotes(observed_at desc) where verified_at is not null;
create index filings_company on public.filings(company_name, announced_at desc);
commit;
