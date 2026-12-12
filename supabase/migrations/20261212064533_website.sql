begin;
create schema filing_private;
revoke all on schema filing_private from public;
grant usage on schema filing_private to anon,authenticated,service_role;
create table public.profiles(
 id uuid primary key references auth.users(id) on delete cascade,
 display_name text check(char_length(display_name)<=100),
 preferences jsonb not null default '{}' check(jsonb_typeof(preferences)='object'),
 created_at timestamptz not null default now(),updated_at timestamptz not null default now()
);
create table public.user_roles(user_id uuid primary key references auth.users(id) on delete cascade,role text not null check(role in('viewer','editor','admin')));
create function public.is_admin() returns boolean language sql stable security definer set search_path='' as $$
 select exists(select 1 from public.user_roles where user_id=auth.uid() and role='admin')
$$;
revoke all on function public.is_admin() from public,anon;
grant execute on function public.is_admin() to authenticated,service_role;
create function filing_private.create_profile() returns trigger language plpgsql security definer set search_path='' as $$
begin
 insert into public.profiles(id,display_name) values(new.id,left(new.raw_user_meta_data->>'full_name',100)) on conflict do nothing;
 return new;
end $$;
revoke all on function filing_private.create_profile() from public,anon,authenticated;
create trigger account_profile after insert on auth.users for each row execute function filing_private.create_profile();
insert into public.profiles(id) select id from auth.users on conflict do nothing;
create table public.sources(
 id uuid primary key default gen_random_uuid(),key text not null unique check(key~'^[a-z][a-z0-9_-]{1,79}$'),
 name text not null check(char_length(trim(name)) between 1 and 160),
 homepage_url text not null check(homepage_url~'^https://[^[:space:]]+$'),
 reliability text not null default 'unverified' check(reliability in('official','licensed','unverified')),
 authorization_status text not null default 'pending' check(authorization_status in('pending','approved','denied')),
 authorization_reference text,authorized_until timestamptz,
 public_display_allowed boolean not null default false,is_enabled boolean not null default false,
 created_at timestamptz not null default now(),updated_at timestamptz not null default now(),
 check(authorization_status<>'approved' or nullif(trim(authorization_reference),'') is not null),
 check(not is_enabled or authorization_status='approved'),
 check(not public_display_allowed or (authorization_status='approved' and reliability in('official','licensed')))
);
create function filing_private.source_allowed(source uuid) returns boolean language sql stable security definer set search_path='' as $$
 select exists(select 1 from public.sources where id=source and authorization_status='approved' and public_display_allowed and is_enabled and (authorized_until is null or authorized_until>now()))
$$;
revoke all on function filing_private.source_allowed(uuid) from public;
grant execute on function filing_private.source_allowed(uuid) to anon,authenticated,service_role;
create table public.articles(
 id uuid primary key default gen_random_uuid(),slug text not null unique check(slug~'^[a-z0-9]+(-[a-z0-9]+)*$'),
 headline text not null check(char_length(trim(headline)) between 1 and 200),
 summary text not null check(char_length(trim(summary)) between 1 and 2000),
 category text not null check(category~'^[a-z][a-z0-9_-]{1,79}$'),
 what_happened text,why_it_matters text,companies text[] not null default '{}',sectors text[] not null default '{}',
 important_numbers jsonb not null default '[]' check(jsonb_typeof(important_numbers)='array'),
 source_id uuid not null references public.sources(id),source_url text not null check(source_url~'^https://[^[:space:]]+$'),
 dedupe_key text not null unique,status text not null default 'draft' check(status in('draft','in_review','published','retracted')),
 is_breaking boolean not null default false,is_sponsored boolean not null default false,sponsor_disclosure text,correction_note text,
 published_at timestamptz,created_at timestamptz not null default now(),updated_at timestamptz not null default now(),
 check(status<>'published' or published_at is not null),
 check(not is_sponsored or nullif(trim(sponsor_disclosure),'') is not null)
);
create table public.article_revisions(
 id bigint generated always as identity primary key,article_id uuid not null references public.articles(id) on delete cascade,
 editor_id uuid references auth.users(id) on delete set null,reason text not null,snapshot jsonb not null,created_at timestamptz not null default now()
);
create table public.ipos(
 id uuid primary key default gen_random_uuid(),slug text not null unique check(slug~'^[a-z0-9]+(-[a-z0-9]+)*$'),
 company_name text not null,description text,segment text not null check(segment in('mainboard','sme')),
 status text not null check(status in('upcoming','open','closed','allotment_awaited','listing_upcoming','listed')),
 exchange text,open_date date,close_date date,allotment_date date,listing_date date,
 price_low numeric(14,2) check(price_low>0),price_high numeric(14,2) check(price_high>0),lot_size integer check(lot_size>0),
 issue_size_rupees numeric(20,2) check(issue_size_rupees>=0),fresh_issue_rupees numeric(20,2) check(fresh_issue_rupees>=0),offer_for_sale_rupees numeric(20,2) check(offer_for_sale_rupees>=0),
 promoters text[] not null default '{}',lead_managers text[] not null default '{}',registrar text,purpose text,
 rhp_url text check(rhp_url~'^https://[^[:space:]]+$'),drhp_url text check(drhp_url~'^https://[^[:space:]]+$'),official_allotment_url text check(official_allotment_url~'^https://[^[:space:]]+$'),
 financials jsonb not null default '{}' check(jsonb_typeof(financials)='object'),strengths text[] not null default '{}',risks text[] not null default '{}',
 source_id uuid not null references public.sources(id),source_url text not null check(source_url~'^https://[^[:space:]]+$'),verified_at timestamptz,
 created_at timestamptz not null default now(),updated_at timestamptz not null default now(),
 check(close_date>=open_date),check(allotment_date>=close_date),check(listing_date>=allotment_date),check(listing_date>=close_date),check(price_high>=price_low),
 check('NaN'::numeric<>all(array[price_low,price_high,issue_size_rupees,fresh_issue_rupees,offer_for_sale_rupees]))
);
create table public.ipo_subscriptions(
 id uuid primary key default gen_random_uuid(),ipo_id uuid not null references public.ipos(id) on delete cascade,
 source_id uuid not null references public.sources(id),source_url text not null check(source_url~'^https://[^[:space:]]+$'),
 observed_at timestamptz not null,verified_at timestamptz,
 retail_multiple numeric(14,4) check(retail_multiple>=0),qib_multiple numeric(14,4) check(qib_multiple>=0),
 nii_multiple numeric(14,4) check(nii_multiple>=0),employee_multiple numeric(14,4) check(employee_multiple>=0),total_multiple numeric(14,4) check(total_multiple>=0),
 created_at timestamptz not null default now(),updated_at timestamptz not null default now(),
 unique(ipo_id,source_id,observed_at),check('NaN'::numeric<>all(array[retail_multiple,qib_multiple,nii_multiple,employee_multiple,total_multiple]))
);
create table public.filings(
 id uuid primary key default gen_random_uuid(),company_name text not null,symbol text,sector text,category text not null,
 title text not null,summary text not null,source_id uuid not null references public.sources(id),
 document_url text not null check(document_url~'^https://[^[:space:]]+$'),dedupe_key text not null unique,announced_at timestamptz not null,verified_at timestamptz,
 created_at timestamptz not null default now(),updated_at timestamptz not null default now()
);
create table public.calendar_events(
 id uuid primary key default gen_random_uuid(),title text not null,category text not null,
 region text not null check(region in('india','international')),importance text not null check(importance in('high','medium','low')),
 starts_at timestamptz not null,ends_at timestamptz,previous_value text,consensus_value text,actual_value text,
 source_id uuid not null references public.sources(id),source_url text not null check(source_url~'^https://[^[:space:]]+$'),source_event_key text not null,verified_at timestamptz,
 created_at timestamptz not null default now(),updated_at timestamptz not null default now(),
 unique(source_id,source_event_key),check(ends_at>=starts_at)
);
create table public.market_quotes(
 id uuid primary key default gen_random_uuid(),symbol text not null,display_name text not null,value numeric(22,8) not null,
 change_percent numeric(16,8),currency text,frequency text not null check(frequency in('real_time','delayed','end_of_day')),
 observed_at timestamptz not null,source_id uuid not null references public.sources(id),unique(symbol,source_id,observed_at),
 check('NaN'::numeric<>all(array[value,change_percent]))
);
create table public.saved_articles(user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,article_id uuid not null references public.articles(id) on delete cascade,created_at timestamptz not null default now(),primary key(user_id,article_id));
create table public.tracked_ipos(user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,ipo_id uuid not null references public.ipos(id) on delete cascade,created_at timestamptz not null default now(),primary key(user_id,ipo_id));
create table public.watchlist_items(user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,symbol text not null check(symbol~'^[A-Z0-9][A-Z0-9&._-]{0,39}$'),exchange text not null check(exchange in('NSE','BSE')),created_at timestamptz not null default now(),primary key(user_id,exchange,symbol));
create table public.feature_flags(key text primary key,enabled boolean not null default false,description text not null,check(not enabled or key not in('grey_market_premium','live_ads','live_payments')));
insert into public.feature_flags values('grey_market_premium',false,'Requires independent regulatory and data permission review.'),('live_ads',false,'Requires publisher credentials and approvals.'),('live_payments',false,'Requires payment configuration and approvals.');
create table public.site_settings(key text primary key,value jsonb not null check(jsonb_typeof(value)='object'),updated_at timestamptz not null default now());
insert into public.site_settings values('plans','{"monthly":99,"annual":999}',now()),('budget','{"monthly_limit":1500,"ai_limit":0}',now()),('contact','{"email":"","operator":"","address":""}',now());
create table public.cost_entries(id uuid primary key default gen_random_uuid(),month date not null,category text not null check(category in('hosting','data','ai','notifications','other')),amount numeric(12,2) not null check(amount>=0 and amount<1000000000),note text not null default '' check(char_length(note)<=500),created_at timestamptz not null default now());
create table public.audit_logs(id bigint generated always as identity primary key,actor_id uuid references auth.users(id) on delete set null,action text not null,target text not null,details jsonb not null default '{}',created_at timestamptz not null default now());
create table public.feed_jobs(
 id uuid primary key default gen_random_uuid(),source_id uuid not null references public.sources(id),
 endpoint text not null check(endpoint~'^https://[^[:space:]]+$'),kind text not null check(kind in('news','ipos','filings','calendar','subscriptions')),
 enabled boolean not null default false,interval_minutes integer not null default 5 check(interval_minutes between 2 and 1440),
 next_run_at timestamptz not null default now(),lease_until timestamptz,failures integer not null default 0,
 last_error text,updated_at timestamptz not null default now(),unique(source_id,endpoint)
);
create table public.ingestion_runs(id uuid primary key default gen_random_uuid(),job_id uuid references public.feed_jobs(id) on delete set null,status text not null check(status in('running','succeeded','failed')),error_code text,attempt integer not null default 1,started_at timestamptz not null default now(),finished_at timestamptz);
create function filing_private.touch() returns trigger language plpgsql set search_path='' as $$ begin new.updated_at:=clock_timestamp();return new;end $$;
revoke all on function filing_private.touch() from public,anon,authenticated;
create function filing_private.audit_content() returns trigger language plpgsql security definer set search_path='' as $$
begin
 if tg_table_name='articles' then
  if new.status='published' and not filing_private.source_allowed(new.source_id) then raise exception 'Publication requires a currently authorized source';end if;
  if tg_op='UPDATE' then
   if old.status='published' and (to_jsonb(old)-'updated_at'-'correction_note') is distinct from (to_jsonb(new)-'updated_at'-'correction_note') and nullif(trim(new.correction_note),'') is null then raise exception 'A correction or retraction note is required';end if;
   insert into public.article_revisions(article_id,editor_id,reason,snapshot) values(old.id,auth.uid(),coalesce(nullif(new.correction_note,''),'Editorial update'),to_jsonb(old));
  end if;
 end if;
 insert into public.audit_logs(actor_id,action,target) values(auth.uid(),tg_table_name||'.'||lower(tg_op),new.id::text);
 return new;
end $$;
revoke all on function filing_private.audit_content() from public,anon,authenticated;

do $$
declare r text;
begin
 foreach r in array array['profiles','sources','articles','ipos','filings','calendar_events','ipo_subscriptions','site_settings','feed_jobs'] loop
  execute format('create trigger touch before update on public.%I for each row execute function filing_private.touch()',r);
 end loop;
 foreach r in array array['articles','ipos','filings','calendar_events','ipo_subscriptions','sources','feed_jobs'] loop
  execute format('create trigger audit_content before insert or update on public.%I for each row execute function filing_private.audit_content()',r);
 end loop;
 foreach r in array array['profiles','user_roles','sources','articles','article_revisions','ipos','ipo_subscriptions','filings','calendar_events','market_quotes','saved_articles','tracked_ipos','watchlist_items','feature_flags','site_settings','cost_entries','audit_logs','feed_jobs','ingestion_runs'] loop
  execute format('alter table public.%I enable row level security',r);
  execute format('revoke all on public.%I from public,anon,authenticated',r);
  execute format('grant all on public.%I to service_role',r);
 end loop;
 foreach r in array array['articles','ipos','ipo_subscriptions','filings','calendar_events','market_quotes'] loop
  execute format('grant select on public.%I to anon,authenticated',r);
 end loop;
 foreach r in array array['articles','ipos','ipo_subscriptions','filings','calendar_events','sources','feed_jobs'] loop
  execute format('grant select,insert,update on public.%I to authenticated',r);
  execute format('create policy admin_write on public.%I for all to authenticated using((select public.is_admin())) with check((select public.is_admin()))',r);
 end loop;
 foreach r in array array['feature_flags','site_settings','cost_entries','ingestion_runs','audit_logs','article_revisions'] loop
  execute format('grant select on public.%I to authenticated',r);
  execute format('create policy admin_read on public.%I for select to authenticated using((select public.is_admin()))',r);
 end loop;
 foreach r in array array['saved_articles','tracked_ipos','watchlist_items'] loop
  execute format('grant select,insert,delete on public.%I to authenticated',r);
  execute format('create policy own_rows on public.%I for all to authenticated using(user_id=(select auth.uid())) with check(user_id=(select auth.uid()))',r);
 end loop;
end $$;
grant usage,select on all sequences in schema public to service_role;
grant select on public.profiles,public.user_roles to authenticated;
grant update(display_name,preferences) on public.profiles to authenticated;
create policy own_profile_read on public.profiles for select to authenticated using(id=(select auth.uid()) or (select public.is_admin()));
create policy own_profile_write on public.profiles for update to authenticated using(id=(select auth.uid())) with check(id=(select auth.uid()));
create policy own_role on public.user_roles for select to authenticated using(user_id=(select auth.uid()) or (select public.is_admin()));
grant select(id,name,homepage_url,reliability) on public.sources to anon;
create policy public_source on public.sources for select to anon,authenticated using(filing_private.source_allowed(id));
create policy public_article on public.articles for select to anon,authenticated using(status='published' and published_at<=now() and filing_private.source_allowed(source_id));
create policy public_ipo on public.ipos for select to anon,authenticated using(verified_at<=now() and filing_private.source_allowed(source_id));
create policy public_subscriptions on public.ipo_subscriptions for select to anon,authenticated using(verified_at<=now() and observed_at<=now() and filing_private.source_allowed(source_id) and exists(select 1 from public.ipos where id=ipo_id));
create policy public_filing on public.filings for select to anon,authenticated using(verified_at<=now() and announced_at<=now() and filing_private.source_allowed(source_id));
create policy public_event on public.calendar_events for select to anon,authenticated using(verified_at<=now() and filing_private.source_allowed(source_id));
create policy public_quote on public.market_quotes for select to anon,authenticated using(observed_at<=now() and filing_private.source_allowed(source_id));
grant select on public.site_settings to anon;
create policy public_setting on public.site_settings for select to anon,authenticated using(key in('plans','contact'));
grant update(value) on public.site_settings to authenticated;
create policy admin_setting_write on public.site_settings for update to authenticated using((select public.is_admin())) with check((select public.is_admin()));
grant insert,update,delete on public.cost_entries to authenticated;
create policy admin_cost_write on public.cost_entries for all to authenticated using((select public.is_admin())) with check((select public.is_admin()));
create function public.delete_my_account() returns void language plpgsql security definer set search_path='' as $$
begin
 if auth.uid() is null then raise exception 'Authentication required';end if;
 delete from auth.users where id=auth.uid();
end $$;
revoke all on function public.delete_my_account() from public,anon;
grant execute on function public.delete_my_account() to authenticated;
create function public.claim_feed_jobs() returns setof public.feed_jobs language sql security definer set search_path='' as $$
 update public.feed_jobs j set lease_until=now()+interval '10 minutes'
 where id in(select id from public.feed_jobs q where enabled and next_run_at<=now() and (lease_until is null or lease_until<now()) and filing_private.source_allowed(source_id) order by next_run_at for update skip locked limit 3) returning j.*
$$;
revoke all on function public.claim_feed_jobs() from public,anon,authenticated;
grant execute on function public.claim_feed_jobs() to service_role;
create index articles_published on public.articles(published_at desc) where status='published';
create index filings_announced on public.filings(announced_at desc);
create index calendar_starts on public.calendar_events(starts_at);
create index ipo_verified on public.ipos(verified_at desc);
create index subscription_history on public.ipo_subscriptions(ipo_id,observed_at);
create index quote_history on public.market_quotes(symbol,observed_at desc);
create index cost_month on public.cost_entries(month);
create index jobs_due on public.feed_jobs(next_run_at) where enabled;
commit;
