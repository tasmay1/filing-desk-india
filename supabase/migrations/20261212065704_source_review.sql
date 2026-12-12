begin;
-- The event inbox is service-only. Anonymous and authenticated roles have neither grants nor a matching policy.
create policy service_events on public.test_webhooks for all to service_role using (true) with check (true);
alter table public.sources add column rights_review_url text check(rights_review_url~'^https://[^[:space:]]+$');
insert into public.sources(key,name,homepage_url,reliability,rights_review_url) values
 ('pib','Press Information Bureau','https://www.pib.gov.in/','official','https://www.pib.gov.in/content/137_2_CopyrightPolicy.aspx'),
 ('rbi','Reserve Bank of India','https://www.rbi.org.in/','official','https://www.rbi.org.in/Scripts/Disclaimer.aspx'),
 ('sebi','SEBI circulars','https://www.sebi.gov.in/','official',null),
 ('issues','SEBI public issues','https://www.sebi.gov.in/sebiweb/home/HomeAction.do?doListing=yes&sid=3&ssid=15&smid=10','official',null),
 ('finance','Ministry of Finance','https://finmin.gov.in/','official',null),
 ('mospi','Ministry of Statistics and Programme Implementation','https://www.mospi.gov.in/','official',null),
 ('fed','Federal Reserve Board','https://www.federalreserve.gov/','official','https://www.federalreserve.gov/disclaimer.htm'),
 ('infosys','Infosys investor relations','https://www.infosys.com/newsroom/press-releases.html','official','https://www.infosys.com/terms-of-use.html')
on conflict(key) do nothing;
-- A verified offer may require more than one lot. Never infer the rule from its segment.
alter table public.ipos add column minimum_lots int check(minimum_lots between 1 and 100000);
-- Remove access to the use of direct row changes to detach imported records from their verification trail.
create function filing_private.preserve_origin() returns trigger language plpgsql set search_path='' as $$
begin
 if old.collected_at is not null and (new.collected_at is distinct from old.collected_at or new.source_url<>old.source_url or new.source_id<>old.source_id or new.dedupe_key<>old.dedupe_key or new.source_published_at is distinct from old.source_published_at or (old.ai_generated and not new.ai_generated)) then
 raise exception 'Preserve the original source, time and import identity';
 end if;
 return new;
end $$;
revoke all on function filing_private.preserve_origin() from public,anon,authenticated;
create trigger preserve_origin before update on public.articles for each row execute function filing_private.preserve_origin();
commit;
