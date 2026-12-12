begin;
-- GoTrue sets invited_at on administrator invitations. User metadata cannot
-- supply this column. Leave existing accounts, recovery and MFA untouched.
create function filing_private.invitation_only() returns trigger
language plpgsql security invoker set search_path = '' as $$
begin
  if new.invited_at is null then
    raise exception using errcode='42501', message='Public registration is closed';
  end if;
  return new;
end
$$;
revoke all on function filing_private.invitation_only() from public,anon,authenticated;
create trigger filing_invitation_only before insert on auth.users
  for each row execute function filing_private.invitation_only();

-- A boolean readiness probe for the deployment process. No Auth data or
-- privileged connection is required to check that the guard is installed.
create function public.registration_guard_active() returns boolean
language sql stable security invoker set search_path = '' as $$
  select exists(
    select from pg_catalog.pg_trigger t
    join pg_catalog.pg_class tab on tab.oid=t.tgrelid
    join pg_catalog.pg_namespace n on n.oid=tab.relnamespace
    join pg_catalog.pg_proc f on f.oid=t.tgfoid
    join pg_catalog.pg_namespace fn on fn.oid=f.pronamespace
    where n.nspname='auth' and tab.relname='users'
      and t.tgname='filing_invitation_only' and t.tgenabled in ('O','A')
      and t.tgtype=7 and fn.nspname='filing_private' and f.proname='invitation_only'
  )
$$;
revoke all on function public.registration_guard_active() from public;
grant execute on function public.registration_guard_active() to anon,authenticated;
commit;
