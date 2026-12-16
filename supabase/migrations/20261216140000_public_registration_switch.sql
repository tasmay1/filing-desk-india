begin;
-- Public registration switch.
-- The invitation-only guard (20261212104357, 20261212200337) stays installed.
-- It now steps aside only while the public_registration flag is on, so the
-- owner can open or close sign-ups instantly without another migration.
-- Self-registered accounts never receive a staff role: user_roles is still
-- writable only by the owner role, and metadata cannot set invited_at or roles.

insert into public.feature_flags(key,enabled,description) values
 ('public_registration',false,'Allow visitors to create ordinary reader accounts. Requires working custom SMTP, Turnstile and REGISTRATION_ENABLED=true. Turn off to close sign-ups immediately.')
on conflict (key) do nothing;

create or replace function filing_private.public_registration_open() returns boolean
language sql stable security definer set search_path='' as $$
 select coalesce((select f.enabled from public.feature_flags f where f.key='public_registration'),false)
$$;
revoke all on function filing_private.public_registration_open() from public,anon,authenticated,service_role;

create or replace function filing_private.invitation_only() returns trigger
language plpgsql security definer set search_path='' as $$
begin
 if new.invited_at is null and not filing_private.public_registration_open() then
   delete from filing_private.invite_permits
   where email_hash=encode(sha256(convert_to(lower(new.email),'UTF8')),'hex')
     and created_at<=now() and expires_at>clock_timestamp();
   if not found then
     raise exception using errcode='42501', message='Public registration is closed';
   end if;
 end if;
 return new;
end$$;

create or replace function filing_private.check_final_invitation() returns trigger
language plpgsql security definer set search_path='' as $$
begin
 if filing_private.public_registration_open() then return null; end if;
 if not exists(select from auth.users u where u.id=new.id and u.invited_at is not null) then
   raise exception using errcode='42501', message='An invitation is required';
 end if;
 return null;
end$$;
revoke all on function filing_private.invitation_only(),filing_private.check_final_invitation() from public,anon,authenticated,service_role;

-- True only while sign-ups are actually blocked: both triggers installed and
-- the public_registration flag off. Beta preflight and the owner-invite script
-- keep requiring this, so beta can never run with open registration.
create or replace function public.registration_guard_active() returns boolean
language sql stable security definer set search_path='' as $$
 select not filing_private.public_registration_open() and (
 select count(*)=2 from pg_catalog.pg_trigger t
 join pg_catalog.pg_class tab on tab.oid=t.tgrelid
 join pg_catalog.pg_namespace n on n.oid=tab.relnamespace
 join pg_catalog.pg_proc f on f.oid=t.tgfoid
 join pg_catalog.pg_namespace fn on fn.oid=f.pronamespace
 where n.nspname='auth' and tab.relname='users' and t.tgenabled in ('O','A')
 and fn.nspname='filing_private' and
 ((t.tgname='filing_invitation_only' and t.tgtype=7 and f.proname='invitation_only') or
 (t.tgname='filing_invitation_commit' and t.tgtype=5 and t.tgdeferrable and t.tginitdeferred and f.proname='check_final_invitation')))
$$;
revoke all on function public.registration_guard_active() from public;
grant execute on function public.registration_guard_active() to anon,authenticated;
commit;
