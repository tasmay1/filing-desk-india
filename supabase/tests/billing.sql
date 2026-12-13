begin;
insert into auth.users(id,invited_at) values('11000000-0000-0000-0000-000000000001',now());
set local role service_role;
insert into public.test_orders values('order_abc','11000000-0000-0000-0000-000000000001',9900,'test');
do $$ begin
 if not public.record_test_payment('a','order_abc','pay_x',9900,'captured',4,0) then raise exception 'Capture missing';end if;
 if public.record_test_payment('a','order_abc','pay_x',9900,'captured',4,0) then raise exception 'Replay';end if;
 perform public.record_test_payment('b','order_abc','pay_x',9900,'refunded',5,9900);
 if public.record_test_payment('c','order_abc','pay_x',9900,'captured',6,0) then raise exception 'Refund reversed';end if;
 begin perform public.record_test_payment('d','order_abc','pay_x',9901,'captured',6,0);
 raise exception 'Amount mismatch accepted';exception when raise_exception then if sqlerrm<>'Invalid test transaction' then raise;end if;end;
end$$;
set local role authenticated;
do $$begin
 if exists(select from public.test_transactions) then raise exception 'Ledger leaked'; end if;
 begin perform public.record_test_payment('x','order_abc','pay_z',9900,'captured',1,0);raise exception 'Forged payment';exception when insufficient_privilege then null;end;
end$$;
rollback;
