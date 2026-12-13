begin;
-- Only the test-mode gateway handler can write this ledger. No live entitlement path.
alter table public.test_subscriptions add column expected_paise integer check(expected_paise>0),
 add column provider_plan text check(provider_plan~'^plan_[A-Za-z0-9]+$');
create table public.test_orders(
 id text primary key check(id~'^order_[A-Za-z0-9]+$'), user_id uuid not null references auth.users on delete cascade,
 amount_paise integer not null check(amount_paise>0), receipt text unique not null,created_at timestamptz not null default now()
);
create table public.test_transactions(
 payment_id text primary key check(payment_id~'^pay_[A-Za-z0-9]+$'),
 user_id uuid not null references auth.users on delete cascade,
 order_id text references public.test_orders on delete cascade,
 subscription_id text references public.test_subscriptions on delete cascade,
 amount_paise integer not null check(amount_paise>0),
 refunded_paise integer not null default 0 check(refunded_paise between 0 and amount_paise),
 state text not null check(state in('captured','failed','refunded','partially_refunded')),
 event_time bigint not null, updated_at timestamptz not null default now(),
 check(num_nonnulls(order_id,subscription_id)=1)
);
create index test_txn_owner on public.test_transactions(user_id,updated_at desc);
create index test_txn_sub on public.test_transactions(subscription_id,event_time desc);
create index test_txn_order on public.test_transactions(order_id);
create index test_order_owner on public.test_orders(user_id);
alter table public.test_orders enable row level security;
alter table public.test_transactions enable row level security;
revoke all on public.test_orders,public.test_transactions from public,anon,authenticated,service_role;
grant select,insert on public.test_orders to service_role;
grant select,insert,update on public.test_transactions to service_role;
grant select on public.test_orders,public.test_transactions to authenticated;
create policy own_order on public.test_orders for select to authenticated using(user_id=(select auth.uid()) or (select public.is_admin()));
create policy own_txn on public.test_transactions for select to authenticated using(user_id=(select auth.uid()) or (select public.is_admin()));
create policy monitor_test_plans on public.test_subscriptions for select to authenticated using((select public.is_admin()));
-- Use verified webhook identities or the separately verified order callback. Amount must match the owner's original terms.
create function public.record_test_payment(p_event text,p_ref text,p_payment text,p_amount int,p_state text,p_when bigint,p_refunded int)
returns boolean language plpgsql security invoker set search_path='' as $$
declare u uuid; ord text; sub text;
begin
 if p_ref like 'sub\_%' then
  select user_id,provider_id into u,sub from public.test_subscriptions where provider_id=p_ref and expected_paise=p_amount;
 else
  select user_id,id into u,ord from public.test_orders where id=p_ref and amount_paise=p_amount;
 end if;
 if u is null or p_when<1 or p_state not in ('captured','failed','refunded','partially_refunded')
 or (p_state='refunded')<>(p_refunded=p_amount)
 or (p_state='partially_refunded')<>(p_refunded>0 and p_refunded<p_amount)
 then raise exception 'Invalid test transaction';end if;
 insert into public.test_webhooks(event_id) values(p_event) on conflict do nothing;
 if not found then return false;end if;
 insert into public.test_transactions as t(payment_id,user_id,order_id,subscription_id,amount_paise,state,event_time,refunded_paise)
 values(p_payment,u,ord,sub,p_amount,p_state,p_when,p_refunded)
 on conflict(payment_id) do update set state=excluded.state,event_time=excluded.event_time,
 refunded_paise=excluded.refunded_paise,updated_at=now()
 where t.user_id=u and coalesce(t.order_id,t.subscription_id)=p_ref and
 t.refunded_paise<=p_refunded and (p_when>=t.event_time or p_refunded>t.refunded_paise) and
 (t.state='failed' or p_state<>'failed');
 return found;
end $$;
revoke all on function public.record_test_payment(text,text,text,int,text,bigint,int) from public,anon,authenticated;
grant execute on function public.record_test_payment(text,text,text,int,text,bigint,int) to service_role;
commit;
