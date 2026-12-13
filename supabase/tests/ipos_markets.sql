begin;
set local role anon;
do $$ begin
 if public.ipos_markets_public_subscription_status() or public.ipos_markets_mobile_status()
 then raise exception 'Pending provider publicly enabled'; end if;
 if has_function_privilege(current_user,'public.claim_ipos_markets()','EXECUTE')
 then raise exception 'Anonymous caller can claim'; end if;
end $$;
reset role;

set local role service_role;
do $$ begin
 if exists(select from public.claim_ipos_markets()) then raise exception 'Pending provider can collect'; end if;
end $$;
reset role;
update public.sources set authorization_status='approved',is_enabled=true,public_display_allowed=true,
  ipo_catalog_rights='Local test only',ipo_mobile_rights='Local test only',
  ipo_subscription_rights='Local test only',ipo_history_rights='Local test only'
where key='ipos_markets';
set local role service_role;
do $$ declare token uuid; begin
 select lease into token from public.claim_ipos_markets();
 if token is null then raise exception 'Approved provider cannot claim'; end if;
 if exists(select from public.claim_ipos_markets()) then raise exception 'Duplicate lease'; end if;
 if public.finish_ipos_markets(gen_random_uuid(),null,'[]') then raise exception 'Stale lease accepted'; end if;
 if not public.finish_ipos_markets(token,jsonb_build_array(jsonb_build_object(
      'slug','sql-provider-test','company_name','SQL Test','segment','sme','status','open',
      'open_date',current_date-1,'close_date',current_date+1,'verified_at',now(),'schedule_tentative',false)),
    jsonb_build_array(jsonb_build_object('slug','sql-provider-test','observed_at',now(),
      'subscription_basis','lower_bound','lower_bound_multiple',2.5,'is_final',false)))
 then raise exception 'Provider batch not committed'; end if;
end $$;
reset role;
set local role anon;
do $$ begin
 if not public.ipos_markets_public_subscription_status() or not public.ipos_markets_mobile_status()
 then raise exception 'Cleared provider hidden'; end if;
 if not exists(select from public.ipo_subscription_latest where ipo->>'slug'='sql-provider-test'
   and total_multiple is null and lower_bound_multiple=2.5)
 then raise exception 'Cleared latest observation missing or basis invalid'; end if;
end $$;
reset role;
update public.sources set ipo_history_rights=null where key='ipos_markets';
set local role anon;
do $$ begin
 if public.ipos_markets_public_subscription_status() or exists(select from public.ipo_subscription_latest)
 then raise exception 'Revoked history remains public'; end if;
end $$;
reset role;
rollback;
select 'PASS: IPO provider permission, leases, basis and immediate revocation';
