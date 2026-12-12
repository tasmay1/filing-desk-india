begin;
-- Some Auth versions set invited_at later in the same transaction.
-- A short, single-use permit allows that intermediate state only.
create table filing_private.invite_permits(
 email_hash text primary key check(email_hash ~ '^[0-9a-f]{64}$'),
 expires_at timestamptz not null,
 created_at timestamptz not null default now(),
 check(expires_at>created_at and expires_at<=created_at+interval '30 minutes')
);
alter table filing_private.invite_permits enable row level security;
revoke all on filing_private.invite_permits from public,anon,authenticated,service_role;

create or replace function filing_private.invitation_only() returns trigger
language plpgsql security definer set search_path='' as $$
begin
 if new.invited_at is null then
   delete from filing_private.invite_permits
   where email_hash=encode(sha256(convert_to(lower(new.email),'UTF8')),'hex')
     and created_at<=now() and expires_at>clock_timestamp();
   if not found then
     raise exception using errcode='42501', message='Public registration is closed';
   end if;
 end if;
 return new;
end$$;

create function filing_private.check_final_invitation() returns trigger
language plpgsql security definer set search_path='' as $$
begin
 if not exists(select from auth.users u where u.id=new.id and u.invited_at is not null) then
   raise exception using errcode='42501', message='An invitation is required';
 end if;
 return null;
end$$;
revoke all on function filing_private.invitation_only(),filing_private.check_final_invitation() from public,anon,authenticated,service_role;
create constraint trigger filing_invitation_commit after insert on auth.users
 deferrable initially deferred for each row when (new.invited_at is null)
 execute function filing_private.check_final_invitation();

create or replace function public.registration_guard_active() returns boolean
language sql stable security invoker set search_path='' as $$
 select count(*)=2 from pg_catalog.pg_trigger t
 join pg_catalog.pg_class tab on tab.oid=t.tgrelid
 join pg_catalog.pg_namespace n on n.oid=tab.relnamespace
 join pg_catalog.pg_proc f on f.oid=t.tgfoid
 join pg_catalog.pg_namespace fn on fn.oid=f.pronamespace
 where n.nspname='auth' and tab.relname='users' and t.tgenabled in ('O','A')
 and fn.nspname='filing_private' and
 ((t.tgname='filing_invitation_only' and t.tgtype=7 and f.proname='invitation_only') or
 (t.tgname='filing_invitation_commit' and t.tgtype=5 and t.tgdeferrable and t.tginitdeferred and f.proname='check_final_invitation'))
$$;
commit;
