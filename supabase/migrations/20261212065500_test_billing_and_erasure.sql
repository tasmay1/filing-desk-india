begin;
create or replace function filing_private.log_controls() returns trigger language plpgsql security definer set search_path='' as $$
begin
 insert into public.audit_logs(actor_id,action,target) values(
 (select id from auth.users where id=auth.uid()),tg_table_name||'.'||lower(tg_op),
 case when tg_table_name='user_roles' and tg_op='DELETE' then 'role removed'
 else coalesce(to_jsonb(new)->>'key',to_jsonb(new)->>'user_id',to_jsonb(new)->>'id',to_jsonb(old)->>'id','control') end);
 return null;
end $$;
create or replace function filing_private.erase_self() returns void language plpgsql security definer set search_path='' as $$
begin
 if auth.uid() is null or (exists(select from public.user_roles where user_id=auth.uid() and role='admin') and not filing_private.at_aal2())
 then raise exception 'A verified session is required'; end if;
 update public.audit_logs set target='deleted account' where target=auth.uid()::text and action like 'user_roles.%';
 delete from auth.sessions where user_id=auth.uid();
 delete from auth.users where id=auth.uid();
end $$;
-- These records cannot grant a live entitlement. Only the verified test webhook writes status.
create table public.test_subscriptions(
 provider_id text primary key check(provider_id~'^sub_[a-zA-Z0-9]+$'),
 user_id uuid not null references auth.users on delete cascade,
 plan text not null check(plan in ('monthly','annual')),state text not null default 'created'
 check(state in ('created','active','cancelled','paused','halted','completed','expired')),
 valid_until timestamptz,last_event bigint not null default 0,created_at timestamptz not null default now());
create index test_subscription_owner on public.test_subscriptions(user_id);
create unique index one_test_plan on public.test_subscriptions(user_id) where state in('created','active','paused','halted');
alter table public.test_subscriptions enable row level security;
revoke all on public.test_subscriptions from public,anon,authenticated;
grant select on public.test_subscriptions to authenticated;
grant select,insert,update on public.test_subscriptions to service_role;
create policy own_test_plan on public.test_subscriptions for select to authenticated using (user_id=(select auth.uid()));
create table public.test_webhooks(event_id text primary key,received_at timestamptz default now());
alter table public.test_webhooks enable row level security;
revoke all on public.test_webhooks from public,anon,authenticated;
grant select,insert on public.test_webhooks to service_role;
create function public.process_test_event(p_event text,p_subscription text,p_state text,p_time bigint,p_until timestamptz)
 returns boolean language plpgsql security invoker set search_path='' as $$
begin
 if not exists(select from public.test_subscriptions where provider_id=p_subscription) then return false;end if;
 insert into public.test_webhooks(event_id) values(p_event) on conflict do nothing;
 if not found then return false;end if;
 update public.test_subscriptions set state=p_state,valid_until=p_until,last_event=p_time
 where provider_id=p_subscription and state not in ('cancelled','completed','expired') and last_event<=p_time;
 return found;
end $$;
revoke all on function public.process_test_event(text,text,text,bigint,timestamptz) from public,anon,authenticated;
grant execute on function public.process_test_event(text,text,text,bigint,timestamptz) to service_role;
-- Expired contracts and hidden subscription observations cannot be collected by accident.
create index article_imported on public.articles(source_id,collected_at desc) where collected_at is not null;
commit;
