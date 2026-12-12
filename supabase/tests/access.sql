begin;
insert into auth.users(id) values('11000000-0000-0000-0000-000000000001'),('11000000-0000-0000-0000-000000000002'),('11000000-0000-0000-0000-000000000003');
insert into public.user_roles(user_id,role) values('11000000-0000-0000-0000-000000000001','admin');
insert into public.sources(id,key,name,homepage_url,reliability,authorization_status,authorization_reference,public_display_allowed,is_enabled) values
 ('12000000-0000-0000-0000-000000000001','test-source','Test source','https://example.invalid','official','approved','fixture permission',true,true),
 ('12000000-0000-0000-0000-000000000002','test-pending','Pending source','https://example.invalid','unverified','pending',null,false,false);
insert into public.articles(id,slug,headline,summary,category,source_id,source_url,dedupe_key,status,published_at) values
 ('13000000-0000-0000-0000-000000000001','test-published','Published','Example','economy','12000000-0000-0000-0000-000000000001','https://example.invalid','published','published',now()),
 ('13000000-0000-0000-0000-000000000002','test-draft','Draft','Example','economy','12000000-0000-0000-0000-000000000001','https://example.invalid','draft','draft',null);
insert into public.watchlist_items(user_id,symbol,exchange) values('11000000-0000-0000-0000-000000000002','EXAMPLE','NSE'),('11000000-0000-0000-0000-000000000003','OTHER','NSE');
set local role anon;
do $$begin
 if(select count(*) from public.articles)<>1 then raise exception 'Anonymous publication isolation failed';end if;
 begin perform * from public.user_roles;raise exception 'Anonymous roles readable';exception when insufficient_privilege then null;end;
end$$;
reset role;
set local role authenticated;
select set_config('request.jwt.claim.sub','11000000-0000-0000-0000-000000000002',true);
do $$begin
 if(select count(*) from public.watchlist_items)<>1 then raise exception 'Watchlist isolation failed';end if;
 if public.is_admin() then raise exception 'Reader became admin';end if;
 begin insert into public.user_roles(user_id,role) values('11000000-0000-0000-0000-000000000002','admin');raise exception 'Role escalation allowed';exception when insufficient_privilege then null;end;
 begin insert into public.articles(slug,headline,summary,category,source_id,source_url,dedupe_key) values('blocked','Blocked','Example','economy','12000000-0000-0000-0000-000000000001','https://example.invalid','blocked');raise exception 'Reader wrote editorial content';exception when insufficient_privilege then null;end;
end$$;
select set_config('request.jwt.claim.sub','11000000-0000-0000-0000-000000000001',true);
do $$begin
 begin update public.articles set summary='Changed' where slug='test-published';raise exception 'Correction check missing';
 exception when raise_exception then if sqlerrm<>'A correction or retraction note is required' then raise;end if;end;
end$$;
update public.articles set summary='Corrected',correction_note='Fixture correction' where slug='test-published';
do $$begin if(select count(*) from public.article_revisions where reason='Fixture correction')<>1 then raise exception 'Revision missing';end if;end$$;
update public.sources set is_enabled=false where key='test-source';
reset role;
set local role anon;
do $$begin if exists(select 1 from public.articles) then raise exception 'Revoked source still public';end if;end$$;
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
