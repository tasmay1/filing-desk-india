do $$
begin
 if not exists(select 1 from information_schema.columns where table_schema='public' and table_name='ipo_subscriptions' and column_name='small_hni_multiple')
 or not exists(select 1 from information_schema.columns where table_schema='public' and table_name='ipo_subscriptions' and column_name='big_hni_multiple')
 or not exists(select 1 from information_schema.columns where table_schema='public' and table_name='ipo_subscriptions' and column_name='shareholder_multiple')
 or not exists(select 1 from information_schema.columns where table_schema='public' and table_name='ipo_subscriptions' and column_name='shares_bid')
 or not exists(select 1 from information_schema.columns where table_schema='public' and table_name='ipo_subscriptions' and column_name='applications')
 or not exists(select 1 from information_schema.columns where table_schema='public' and table_name='ipo_subscriptions' and column_name='is_final')
 then raise exception 'subscription tracker columns are missing'; end if;
 if exists(select 1 from public.feature_flags where key='ipo_subscriptions' and enabled)
 then raise exception 'subscription public release gate must remain disabled'; end if;
 if not exists(select 1 from pg_policies where schemaname='public' and tablename='ipo_subscriptions' and policyname='public_subscriptions' and qual='false')
 then raise exception 'subscription public RLS policy must remain closed'; end if;
end $$;
select 'PASS: subscription schema expanded while public release gate and RLS remain closed';
