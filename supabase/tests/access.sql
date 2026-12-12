begin;
set local role anon;
do $$begin
 if not public.registration_guard_active() then raise exception 'Missing registration guard';end if;
end$$;
reset role;
do $$begin
 begin
   insert into auth.users(id,raw_user_meta_data)
   values(gen_random_uuid(),'{"invited_at":"2020-01-01","role":"admin"}');
   raise exception 'Public signup was accepted';
 exception when insufficient_privilege then
   if sqlerrm <> 'Public registration is closed' then raise;end if;
 end;
end$$;
insert into auth.users(id,invited_at) values('11000000-0000-0000-0000-000000000001',now()),('11000000-0000-0000-0000-000000000002',now()),('11000000-0000-0000-0000-000000000003',now());
insert into auth.sessions(id,user_id) values('15000000-0000-0000-0000-000000000001','11000000-0000-0000-0000-000000000001');
insert into public.user_roles(user_id,role) values('11000000-0000-0000-0000-000000000001','admin');
insert into public.sources(id,key,name,homepage_url,reliability,authorization_status,authorization_reference,public_display_allowed,is_enabled) values
 ('12000000-0000-0000-0000-000000000001','test-source','Test source','https://example.invalid','official','approved','fixture permission',true,true),
 ('12000000-0000-0000-0000-000000000002','test-pending','Pending source','https://example.invalid','unverified','pending',null,false,false);
insert into public.articles(id,slug,headline,summary,category,source_id,source_url,dedupe_key,status,published_at) values
 ('13000000-0000-0000-0000-000000000001','test-published','Published','Example','economy','12000000-0000-0000-0000-000000000001','https://example.invalid','published','published',now()),
 ('13000000-0000-0000-0000-000000000002','test-draft','Draft','Example','economy','12000000-0000-0000-0000-000000000001','https://example.invalid','draft','draft',null);
insert into public.watchlist_items(user_id,symbol,exchange) values('11000000-0000-0000-0000-000000000002','EXAMPLE','NSE'),('11000000-0000-0000-0000-000000000003','OTHER','NSE');
insert into public.market_quotes(symbol,display_name,value,change_percent,frequency,observed_at,source_id,verified_at) values
 ('OBS','Test sample',1.20,-0.23,'delayed',now(),'12000000-0000-0000-0000-000000000001',now()),
 ('HIDDEN','Hidden',1.2,null,'delayed',now(),'12000000-0000-0000-0000-000000000001',null);
set local role anon;
do $$begin if(select count(*) from public.market_quotes)<>1 then raise exception 'Quote review isolation failed';end if;end$$;
do $$begin
 if(select count(*) from public.articles)<>1 then raise exception 'Anonymous publication isolation failed';end if;
 begin perform * from public.user_roles;raise exception 'Anonymous roles readable';exception when insufficient_privilege then null;end;
end$$;
reset role;
set local role authenticated;
select set_config('request.jwt.claim.sub','11000000-0000-0000-0000-000000000002',true);
do $$begin
 if(select count(*) from public.watchlist_items)<>1 then raise exception 'Watchlist isolation failed';end if;
 begin insert into public.market_quotes(symbol,display_name,value,frequency,observed_at,source_id) values('BLOCKED','No',1,'delayed',now(),'12000000-0000-0000-0000-000000000001');raise exception 'Reader edited a quote';exception when insufficient_privilege then null;end;
 if public.is_admin() then raise exception 'Reader became admin';end if;
 begin insert into auth.sessions(id,user_id) values('15000000-0000-0000-0000-000000000001','11000000-0000-0000-0000-000000000001');
insert into public.user_roles(user_id,role) values('11000000-0000-0000-0000-000000000002','admin');raise exception 'Role escalation allowed';exception when insufficient_privilege then null;end;
 begin insert into public.articles(slug,headline,summary,category,source_id,source_url,dedupe_key) values('blocked','Blocked','Example','economy','12000000-0000-0000-0000-000000000001','https://example.invalid','blocked');raise exception 'Reader wrote editorial content';exception when insufficient_privilege then null;end;
end$$;
select set_config('request.jwt.claim.sub','11000000-0000-0000-0000-000000000001',true);
do $$begin if public.is_admin() then raise exception 'MFA bypass';end if; end$$;
select set_config('request.jwt.claims','{"aal":"aal2","session_id":"15000000-0000-0000-0000-000000000001"}',true);
do $$begin if not public.is_admin() then raise exception 'AAL2 admin denied';end if;
 begin update public.articles set summary='Changed' where slug='test-published';raise exception 'Correction check missing';
 exception when raise_exception then if sqlerrm<>'A correction or retraction note is required' then raise;end if;end;
end$$;
update public.articles set summary='Corrected',correction_note='Fixture correction' where slug='test-published';
do $$begin if(select count(*) from public.article_revisions where reason='Fixture correction')<>1 then raise exception 'Revision missing';end if;end$$;
update public.sources set is_enabled=false where key='test-source';
select public.delete_my_account();
reset role;
do $$begin if exists(select from auth.users where id='11000000-0000-0000-0000-000000000001') then raise exception 'MFA admin deletion failed';end if;end$$;
reset role;
set local role anon;
do $$begin if exists(select 1 from public.articles) or exists(select 1 from public.market_quotes) then raise exception 'Revoked source still public';end if;end$$;
reset role;
set local role authenticated;
select set_config('request.jwt.claim.sub','11000000-0000-0000-0000-000000000002',true);
select public.delete_my_account();
reset role;
do $$begin
 if exists(select 1 from auth.users where id='11000000-0000-0000-0000-000000000002') then raise exception 'Deletion failed';end if;
 if exists(select 1 from public.watchlist_items where user_id='11000000-0000-0000-0000-000000000002') then raise exception 'Personal rows retained';end if;
 if not exists(select 1 from auth.users where id='11000000-0000-0000-0000-000000000003') then raise exception 'Another account deleted';end if;
 begin update public.feature_flags set enabled=true where key='grey_market_premium';raise exception 'GMP gate bypassed';exception when check_violation then null;end;
end$$;
select 'PASS: public visibility, source revocation, user isolation, role protection, editorial authorization, correction history, data deletion and GMP release gate';
rollback;
begin;
set local role anon;
do $$begin
 if has_table_privilege('anon','public.listing_observations','SELECT,INSERT,DELETE,UPDATE') then
   raise exception 'Unreleased listing data exposed';
 end if;
end$$;
reset role;
set local role authenticated;
do $$begin
 if exists(select from public.listing_observations) then raise exception 'Reader listing exposure';end if;
 begin
  insert into public.listing_observations(ipo_id,source_id,source_url,exchange,observed_at,issue_price,listing_price)
  values(gen_random_uuid(),gen_random_uuid(),'https://example.invalid','BSE',now(),1,1);
  raise exception 'Reader listing write permitted';
 exception when insufficient_privilege then null;end;
end$$;
rollback;

begin;
insert into filing_private.invite_permits(email_hash,expires_at)
 values(encode(sha256(convert_to('review@example.invalid','UTF8')),'hex'),now()+interval '10 minutes');
do $$begin
 begin
   insert into auth.users(id,email,raw_user_meta_data) values(gen_random_uuid(),'review@example.invalid','{"invited_at":"2020-01-01","admin":true}');
   set constraints all immediate;
   raise exception 'Uninvited user accepted';
 exception when insufficient_privilege then
   if sqlerrm <> 'An invitation is required' then raise;end if;
 end;
end$$;
insert into auth.users(id,email) values('11000000-0000-0000-0000-000000000055','review@example.invalid');
update auth.users set invited_at=now() where id='11000000-0000-0000-0000-000000000055';
set constraints all immediate;
do $$begin
 if exists(select from filing_private.invite_permits) or exists(select from public.user_roles where role='admin') then raise exception 'Invitation not consumed safely';end if;
end$$;
rollback;
