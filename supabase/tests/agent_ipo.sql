begin;
insert into public.sources(key,name,homepage_url,reliability,authorization_status,authorization_reference,public_display_allowed,is_enabled,ai_allowed,ai_reference)
 values('ipo_src','IPO test source','https://ipo.invalid/data','official','approved','fixture permission',true,true,true,'fixture AI approval'),
       ('ipo_other','Other IPO source','https://other.invalid/','official','approved','fixture permission',true,true,true,'fixture AI approval'),
       ('ipo_noai','IPO no AI','https://noai-ipo.invalid/','official','approved','fixture permission',true,true,false,null);
do $$declare
 now_utc text:=to_char(now() at time zone 'UTC' - interval '5 minutes','YYYY-MM-DD"T"HH24:MI:SS"Z"');
 today date:=(now() at time zone 'Asia/Kolkata')::date;
 base jsonb; b jsonb; other uuid;
begin
 base:=jsonb_build_object('type','ipo_update','source','ipo_src','url','https://ipo.invalid/ipo-details/fixture-tech','verified',true,'checkedAt',now_utc,
  'company','Fixture Tech Limited','segment','mainboard','open',today+1,'close',today+3,'allotment',today+4,'listing',today+6,
  'priceLow',100,'priceHigh',110,'lotSize',136,'issueSizeCrore',500,'freshIssueCrore',300,'offerForSaleCrore',200,'registrar','Fixture Registrar');
 -- API roles cannot execute the function.
 begin set local role service_role; perform filing_private.agent_ipo_upsert(jsonb_build_array(base)); raise exception 'Service role allowed';
 exception when insufficient_privilege then null; end;
 reset role;
 -- Flag off: new IPO lands private with derived status and rupee amounts.
 b:=filing_private.agent_ipo_upsert(jsonb_build_array(base));
 if b->>'accepted'<>'1' or (b->>'published')::boolean then raise exception 'Private insert broken %',b; end if;
 if not exists(select from public.ipos where slug='fixture-tech' and status='upcoming' and verified_at is null and issue_size_rupees=5000000000
   and price_high=110 and lot_size=136 and schedule_tentative) then raise exception 'Insert fields wrong'; end if;
 if not exists(select from public.editorial_batches where id=(b->>'batch')::uuid and action='agent_ipo' and actor is null) then raise exception 'Audit missing'; end if;
 -- Flag on: same IPO is matched by name (case and "Limited" ignored), updated and published.
 update public.feature_flags set enabled=true where key='agent_ipo_updates';
 b:=filing_private.agent_ipo_upsert(jsonb_build_array(base||jsonb_build_object('url','https://ipo.invalid/ipo-details/fixture','company','FIXTURE TECH','priceLow',105,'registrar',null)-'registrar'));
 if b->>'accepted'<>'1' or b->'changes'->0->>'action'<>'update' or b->'changes'->0->>'slug'<>'fixture-tech' then raise exception 'Update broken %',b; end if;
 if not exists(select from public.ipos where slug='fixture-tech' and price_low=105 and registrar='Fixture Registrar' and verified_at is not null) then raise exception 'Update fields wrong'; end if;
 if (select count(*) from public.ipos where company_name ilike 'fixture tech%')<>1 then raise exception 'Duplicate IPO created'; end if;
 -- IPOs owned by another source are never modified.
 insert into public.ipos(source_id,source_url,company_name,slug,segment,status,open_date,close_date)
  select id,'https://other.invalid/x','Other Co Ltd','other-co','sme','upcoming',today+2,today+4 from public.sources where key='ipo_other' returning id into other;
 b:=filing_private.agent_ipo_upsert(jsonb_build_array(base||jsonb_build_object('url','https://ipo.invalid/other','company','Other Co Limited','segment','sme','open',today+2,'close',today+4)-'allotment'-'listing'));
 if b->>'accepted'<>'0' or b->'skipped'->0->>'reason'<>'IPO exists under another source' then raise exception 'Foreign row touched %',b; end if;
 -- Validation is per record: bad rows are reported, good rows still apply.
 b:=filing_private.agent_ipo_upsert(jsonb_build_array(
  base||jsonb_build_object('company','Bad Dates Ltd','url','https://ipo.invalid/bad','close',today-5),
  base||jsonb_build_object('company','Wrong Host Ltd','url','https://evil.invalid/x'),
  base||jsonb_build_object('company','No AI Ltd','source','ipo_noai','url','https://noai-ipo.invalid/x'),
  base||jsonb_build_object('company','Stale Ltd','url','https://ipo.invalid/stale','checkedAt','2020-01-01T00:00:00Z'),
  base||jsonb_build_object('company','Extra Ltd','url','https://ipo.invalid/extra','gmp',50),
  base||jsonb_build_object('company','Band Ltd','url','https://ipo.invalid/band','priceLow',120),
  base||jsonb_build_object('company','Good Second Limited','url','https://ipo.invalid/good','open',today-2,'close',today)));
 if jsonb_array_length(b->'errors')<>6 or b->>'accepted'<>'1' then raise exception 'Per-record validation broken %',b; end if;
 if not exists(select from public.ipos where slug='good-second' and status='open') then raise exception 'Good row missing'; end if;
 -- Status refresh: a stale status on this source's rows is corrected on the next run.
 update public.ipos set status='upcoming' where slug='good-second';
 perform filing_private.agent_ipo_upsert(jsonb_build_array(base));
 if (select status from public.ipos where slug='good-second')<>'open' then raise exception 'Status refresh broken'; end if;
 if (select status from public.ipos where slug='other-co')<>'upcoming' then raise exception 'Foreign status touched'; end if;
 -- Flag off again: published rows are not changed.
 update public.feature_flags set enabled=false where key='agent_ipo_updates';
 b:=filing_private.agent_ipo_upsert(jsonb_build_array(base||jsonb_build_object('priceHigh',999)));
 if b->>'accepted'<>'0' or (select price_high from public.ipos where slug='fixture-tech')<>110 then raise exception 'Published row changed while off %',b; end if;
 if filing_private.ipo_stage(today-10,today-8,today-6,today-1,today)<>'listed' or filing_private.ipo_stage(today-10,today-8,today-1,today+1,today)<>'listing_upcoming'
   or filing_private.ipo_stage(today-10,today-8,today+1,null,today)<>'allotment_awaited' or filing_private.ipo_stage(today-10,today-8,null,null,today)<>'closed' then raise exception 'Stage logic broken'; end if;
end$$;
rollback;
