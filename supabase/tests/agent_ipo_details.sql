begin;
insert into public.sources(key,name,homepage_url,reliability,authorization_status,authorization_reference,public_display_allowed,is_enabled,ai_allowed,ai_reference)
 values('det_src','Detail test source','https://detail.invalid/data','official','approved','fixture permission',true,true,true,'fixture AI approval'),
       ('det_noai','Detail no AI','https://noai-detail.invalid/','official','approved','fixture permission',true,true,false,null)
 on conflict (key) do nothing;
-- SEBI offer documents: the only source allowed to supply strengths and risks.
update public.sources set ai_allowed=true,ai_reference='fixture AI approval',authorization_reference=coalesce(authorization_reference,'fixture permission'),
 authorization_status='approved',public_display_allowed=true,is_enabled=true where key='issues';
do $$declare
 now_utc text:=to_char(now() at time zone 'UTC' - interval '5 minutes','YYYY-MM-DD"T"HH24:MI:SS"Z"');
 today date:=(now() at time zone 'Asia/Kolkata')::date;
 base jsonb; b jsonb; sebi_host text; foreign_src uuid;
begin
 select split_part(homepage_url,'/',3) into sebi_host from public.sources where key='issues';
 if sebi_host is null then raise exception 'Fixture needs the issues source'; end if;
 -- A published IPO created by a different source (like SEBI public issues), with empty details.
 select id into foreign_src from public.sources where key='issues';
 insert into public.ipos(source_id,source_url,company_name,slug,segment,status,open_date,close_date,registrar,verified_at)
  values(foreign_src,'https://'||sebi_host||'/x','Detail Foods Limited','detail-foods','sme','open',today-2,today,null,now()-interval '1 hour');
 base:=jsonb_build_object('type','ipo_details','source','det_src','url','https://detail.invalid/ipo-details/detail-foods','verified',true,
  'checkedAt',now_utc,'slug','detail-foods','registrar','Bigshare Services Pvt Ltd',
  'officialAllotmentUrl','https://ipo.bigshareonline.com/IPO_Status.html','leadManagers',jsonb_build_array('Fixture Capital Advisors'),
  'promoters',jsonb_build_array('A. Person','B. Person'),
  'financialsCrore',jsonb_build_object('Mar 2026',jsonb_build_object('totalIncome',225.37,'profitAfterTax',12.5),'Mar 2025',jsonb_build_object('totalIncome',177.2)));
 -- API roles cannot execute the function.
 begin set local role service_role; perform filing_private.agent_ipo_details(jsonb_build_array(base)); raise exception 'Service role allowed';
 exception when insufficient_privilege then null; end;
 reset role;
 -- Flag off: a published IPO is not changed.
 update public.feature_flags set enabled=false where key='agent_ipo_updates';
 b:=filing_private.agent_ipo_details(jsonb_build_array(base));
 if b->>'accepted'<>'0' or b->'skipped'->0->>'reason'<>'Published IPO cannot change while agent_ipo_updates is off' then raise exception 'Flag-off guard broken %',b; end if;
 if (select registrar from public.ipos where slug='detail-foods') is not null then raise exception 'Changed while off'; end if;
 -- Flag on: empty fields on another source's IPO are filled and credited.
 update public.feature_flags set enabled=true where key='agent_ipo_updates';
 b:=filing_private.agent_ipo_details(jsonb_build_array(base));
 if b->>'accepted'<>'1' or jsonb_array_length(b->'changes'->0->'filled')<>5 then raise exception 'Fill broken %',b; end if;
 if not exists(select from public.ipos where slug='detail-foods' and registrar='Bigshare Services Pvt Ltd' and lead_managers=array['Fixture Capital Advisors']
   and promoters=array['A. Person','B. Person'] and official_allotment_url='https://ipo.bigshareonline.com/IPO_Status.html'
   and financials->>'unit'='₹ crore' and (financials->'Mar 2026'->>'total_income')::numeric=225.37
   and source_url='https://'||sebi_host||'/x' and source_id=foreign_src
   and detail_sources->0->>'source'='det_src' and detail_sources->0->>'name'='Detail test source' and jsonb_array_length(detail_sources->0->'fields')=5)
  then raise exception 'Filled values or provenance wrong'; end if;
 if not exists(select from public.editorial_batches where id=(b->>'batch')::uuid and action='agent_ipo_details' and actor is null) then raise exception 'Audit missing'; end if;
 -- Stored values are never overwritten; a differing value is reported.
 b:=filing_private.agent_ipo_details(jsonb_build_array(base||jsonb_build_object('registrar','Another Registrar')));
 if b->>'accepted'<>'0' or b->'skipped'->0->>'reason'<>'Stored values differ; not overwritten' or not (b->'skipped'->0->'conflicts' ? 'registrar')
  then raise exception 'Overwrite guard broken %',b; end if;
 if (select registrar from public.ipos where slug='detail-foods')<>'Bigshare Services Pvt Ltd' then raise exception 'Registrar overwritten'; end if;
 -- Same values again: nothing to do.
 b:=filing_private.agent_ipo_details(jsonb_build_array(base));
 if b->>'accepted'<>'0' or b->'skipped'->0->>'reason'<>'Nothing new to fill' then raise exception 'Idempotence broken %',b; end if;
 -- Strengths and risks only from SEBI offer documents.
 b:=filing_private.agent_ipo_details(jsonb_build_array(base||jsonb_build_object('strengths',jsonb_build_array('Long-standing distribution network across three states'))));
 if b->'errors'->0->>'field'<>'strengths' then raise exception 'Strengths accepted from non-SEBI source %',b; end if;
 b:=filing_private.agent_ipo_details(jsonb_build_array(jsonb_build_object('type','ipo_details','source','issues','url','https://'||sebi_host||'/filings/rhp-detail-foods.pdf',
  'verified',true,'checkedAt',now_utc,'slug','detail-foods','strengths',jsonb_build_array('Long-standing distribution network across three states'),
  'risks',jsonb_build_array('Revenue depends on a small number of customers'))));
 if b->>'accepted'<>'1' or (select cardinality(strengths)+cardinality(risks) from public.ipos where slug='detail-foods')<>2 then raise exception 'SEBI strengths broken %',b; end if;
 -- Validation is per record.
 b:=filing_private.agent_ipo_details(jsonb_build_array(
  base||jsonb_build_object('slug','missing-ipo'),
  base||jsonb_build_object('url','https://evil.invalid/x'),
  base||jsonb_build_object('source','det_noai','url','https://noai-detail.invalid/x'),
  base||jsonb_build_object('checkedAt','2020-01-01T00:00:00Z'),
  base||jsonb_build_object('gmp',10),
  base||jsonb_build_object('officialAllotmentUrl','https://evil.example/allot'),
  base||jsonb_build_object('officialAllotmentUrl','https://bigshareonline.com.evil.example/x'),
  base||jsonb_build_object('leadManagers',jsonb_build_array('Same','same')),
  base||jsonb_build_object('financialsCrore',jsonb_build_object('2026',jsonb_build_object('totalIncome',1))),
  base||jsonb_build_object('financialsCrore',jsonb_build_object('Mar 2026',jsonb_build_object('gmp',1))),
  base||jsonb_build_object('financialsCrore',jsonb_build_object('Mar 2026',jsonb_build_object('totalIncome','225'))),
  base||jsonb_build_object('type','ipo_update')));
 if jsonb_array_length(b->'errors')<>12 or b->>'accepted'<>'0' then raise exception 'Per-record validation broken %',b; end if;
end$$;
rollback;
