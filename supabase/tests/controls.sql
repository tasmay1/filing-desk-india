begin;
insert into public.sources(id,key,name,homepage_url,reliability,authorization_status,authorization_reference,public_display_allowed,is_enabled,ai_allowed,ai_reference)
values('99000000-0000-0000-0000-000000000001','audit','Test','https://example.invalid','official','approved','test',true,true,true,'test');
insert into public.feed_jobs(source_id,endpoint,kind,enabled)
 select id,'https://example.invalid/'||n,'news',true from public.sources cross join generate_series(1,2) n where key='audit';
insert into public.articles(source_id,source_url,headline,summary,category,slug,dedupe_key,collected_at,source_published_at)
 select id,'https://example.invalid','Test','Test','economy','test-'||n,'test-'||n,now(),now() from public.sources cross join generate_series(1,52) n where key='audit';
set local role authenticated;
do $$begin
 if exists(select from public.sources) or exists(select from public.ai_usage) or exists(select from public.feed_jobs) then raise exception 'Admin data leaked';end if;
 begin perform public.claim_feed_jobs();raise exception 'Claim allowed';exception when insufficient_privilege then null;end;
 begin perform public.storage_bytes();raise exception 'Telemetry leaked';exception when raise_exception then if sqlerrm<>'Admin MFA required' then raise;end if;end;
end$$;
reset role;
set local role service_role;
do $$declare j public.feed_jobs; a uuid;begin
 if exists(select from public.claim_feed_jobs()) then raise exception 'Emergency stop bypassed'; end if;
 update public.site_settings set value='{"collect":true,"ai":true,"monthly_calls":51,"monthly_inr":1}' where key='operations';
 if (select count(*) from public.claim_feed_jobs())<>1 or exists(select from public.claim_feed_jobs()) then raise exception 'Lease failed';end if;
 select * into j from public.feed_jobs where lease_id is not null;
 if not public.finish_feed(j.lease_id,'HTTP_FAILED') or public.finish_feed(j.lease_id,null) then raise exception 'Fencing failed';end if;
 if not exists(select from public.feed_jobs where failures=1 and next_run_at>=now()+interval '30 minutes') or exists(select from public.claim_feed_jobs()) then raise exception 'Throttle failed';end if;
 update public.feed_jobs set enabled=false where id<>j.id;
 for i in 2..5 loop
  update public.sources set last_attempt_at=null;
  update public.feed_jobs set next_run_at=now();
  select * into strict j from public.claim_feed_jobs();
  perform public.finish_feed(j.lease_id,'HTTP_FAILED');
 end loop;
 if exists(select from public.feed_jobs where enabled) then raise exception 'Retry cap failed';end if;
 select id into a from public.articles where slug='test-1';
 if not public.reserve_draft(a,'gemini-3.1-flash-lite',1) or public.reserve_draft(a,'gemini-3.1-flash-lite',0) then raise exception 'AI dedup failed';end if;
 if public.reserve_draft((select id from public.articles where slug='test-2'),'gemini-3.1-flash-lite',1) then raise exception 'Budget bypass';end if;
 for i in 2..50 loop
  if not public.reserve_draft((select id from public.articles where slug='test-'||i),'gemini-3.1-flash-lite',0) then raise exception 'AI blocked too soon';end if;
 end loop;
 if public.reserve_draft((select id from public.articles where slug='test-51'),'gemini-3.1-flash-lite',0) then raise exception 'Day cap bypass'; end if;
 update public.ai_usage set created_at=created_at-interval '40 days';
 update public.site_settings set value='{"collect":true,"ai":true,"monthly_calls":1,"monthly_inr":0}' where key='operations';
 update public.sources set ai_allowed=false;
 if public.reserve_draft((select id from public.articles where slug='test-51'),'gemini-3.1-flash-lite',0) then raise exception 'Rights bypass'; end if;
 update public.sources set ai_allowed=true where key='audit';
 if not public.reserve_draft((select id from public.articles where slug='test-51'),'gemini-3.1-flash-lite',0) or public.reserve_draft((select id from public.articles where slug='test-52'),'gemini-3.1-flash-lite',0) then raise exception 'Monthly cap bypass';end if;
end$$;
reset role;
select 'PASS: lease fencing, retry ceiling, permission, monthly, daily and duplicate limits';
rollback;
begin;
insert into auth.users(id,invited_at) values('11000000-0000-0000-0000-000000000001',now()),('11000000-0000-0000-0000-000000000002',now());
set local role service_role;
insert into public.test_subscriptions(provider_id,user_id,plan) values('sub_ABC','11000000-0000-0000-0000-000000000001','monthly');
do $$begin
 if not public.process_test_event('first','sub_ABC','active',10,now()+interval '1 day') or public.process_test_event('first','sub_ABC','active',10,now()) then raise exception 'Duplicate webhook accepted';end if;
 if public.process_test_event('late','sub_ABC','paused',9,null) then raise exception 'Stale webhook accepted';end if;
 perform public.process_test_event('cancel','sub_ABC','cancelled',11,null);
 if public.process_test_event('reactivate','sub_ABC','active',12,now()) then raise exception 'Cancelled plan reactivated';end if;
end$$;
reset role;
set local role authenticated;
select set_config('request.jwt.claim.sub','11000000-0000-0000-0000-000000000002',true);
do $$begin
 if exists(select from public.test_subscriptions) then raise exception 'Entitlement leak';end if;
 begin perform public.process_test_event('attack','sub_ABC','active',13,now());raise exception 'User granted subscription';exception when insufficient_privilege then null;end;
end$$;
select 'PASS test-only subscription isolation and replay protection';
rollback;

begin;
update public.site_settings set value='{"collect":true}' where key='operations';
update public.sources set authorization_status='approved',authorization_reference='test',is_enabled=true where key='rbi';
insert into public.ipos(slug,company_name,segment,status,open_date,close_date,rhp_url,source_url,source_id)
 select 'private-window-check','Private test','mainboard','upcoming',current_date-3,current_date-2,'https://example.invalid/file.pdf','https://example.invalid',id from public.sources where key='issues';
insert into public.feed_jobs(source_id,endpoint,kind,format,enabled,interval_minutes)
select id,'https://www.rbi.org.in/pressreleases_rss.xml?extra','news','rss',true,60 from public.sources where key='rbi';
set local role service_role;
do $$begin
 if exists(select from public.claim_feed_jobs()) then raise exception 'Loose feed match';end if;
 update public.feed_jobs set endpoint='https://www.rbi.org.in/pressreleases_rss.xml' where endpoint like '%?extra';
 update public.sources set authorized_until=now()-interval '1 hour' where key='rbi';
 if exists(select from public.claim_feed_jobs()) then raise exception 'Expired feed';end if;
 update public.sources set authorized_until=null where key='rbi';
 if (select count(*) from public.claim_feed_jobs())<>1 then raise exception 'Private claim failed';end if;
 if not exists(select from public.ipos where slug='private-window-check' and status='closed' and verified_at is null) then raise exception 'Scheduled private window update failed';end if;
 insert into public.india_source_leads(source_url,source_day,source_stamp,source_id,title)
 select 'https://www.rbi.org.in/Scripts/BS_PressReleaseDisplay.aspx?prid=64116',current_date,current_date::text,id,'Private test' from public.sources where key='rbi';
end$$;
set local role authenticated;
do $$begin
 if exists(select from public.india_source_leads) or exists(select from public.sources where key='rbi') then raise exception 'Private research leaked';end if;
end$$;
set local role anon;
do $$begin
 begin perform 1 from public.india_source_leads; raise exception 'Anonymous access to leads';exception when insufficient_privilege then null;end;
end$$;
rollback;
