-- Public registration switch (20261216140000). Runs in a rolled-back transaction.
begin;
do $$begin
 if exists(select from public.feature_flags where key='public_registration' and enabled) then
   raise exception 'public_registration must ship disabled';
 end if;
 if not public.registration_guard_active() then raise exception 'Guard should be active while the flag is off';end if;
end$$;

-- Flag off: an uninvited sign-up is refused, even with forged metadata.
do $$begin
 begin
   insert into auth.users(id,email,raw_user_meta_data)
   values('16000000-0000-0000-0000-000000000001','closed@example.invalid','{"invited_at":"2020-01-01","role":"admin"}');
   raise exception 'Closed registration accepted a sign-up';
 exception when insufficient_privilege then
   if sqlerrm <> 'Public registration is closed' then raise;end if;
 end;
end$$;

-- Visitors cannot open registration themselves.
set local role anon;
do $$begin
 begin
   update public.feature_flags set enabled=true where key='public_registration';
 exception when insufficient_privilege then null;
 end;
end$$;
set local role authenticated;
do $$begin
 begin
   update public.feature_flags set enabled=true where key='public_registration';
 exception when insufficient_privilege then null;
 end;
end$$;
reset role;
do $$begin
 if exists(select from public.feature_flags where key='public_registration' and enabled) then
   raise exception 'A visitor opened registration';
 end if;
end$$;

-- Flag on (owner only): an ordinary account is created with no staff role.
update public.feature_flags set enabled=true where key='public_registration';
do $$begin
 if public.registration_guard_active() then raise exception 'Guard should report inactive while open';end if;
end$$;
insert into auth.users(id,email,raw_user_meta_data)
values('16000000-0000-0000-0000-000000000002','reader@example.invalid','{"role":"admin"}');
set constraints all immediate;
do $$begin
 if exists(select from public.user_roles where user_id='16000000-0000-0000-0000-000000000002') then
   raise exception 'Self-registered account received a role';
 end if;
end$$;
set local role authenticated;
do $$begin
 begin
   insert into public.user_roles(user_id,role) values('16000000-0000-0000-0000-000000000002','admin');
   raise exception 'Reader granted itself a role';
 exception when insufficient_privilege then null;
 end;
end$$;
reset role;

-- Flag off again: sign-ups close immediately; the existing reader is kept.
update public.feature_flags set enabled=false where key='public_registration';
do $$begin
 if not public.registration_guard_active() then raise exception 'Guard did not come back';end if;
 begin
   insert into auth.users(id,email) values('16000000-0000-0000-0000-000000000003','late@example.invalid');
   raise exception 'Re-closed registration accepted a sign-up';
 exception when insufficient_privilege then
   if sqlerrm <> 'Public registration is closed' then raise;end if;
 end;
 if not exists(select from auth.users where id='16000000-0000-0000-0000-000000000002') then
   raise exception 'Closing registration removed an existing account';
 end if;
end$$;
rollback;
