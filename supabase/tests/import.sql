begin;
insert into auth.users(id,invited_at) values('11000000-0000-0000-0000-000000000001',now());
insert into auth.sessions(id,user_id) values('15000000-0000-0000-0000-000000000001','11000000-0000-0000-0000-000000000001');
insert into public.user_roles(user_id,role) values('11000000-0000-0000-0000-000000000001','admin');
insert into public.sources(key,name,homepage_url,reliability,authorization_status,authorization_reference,public_display_allowed,is_enabled)
 values('batch','Test source','https://example.invalid','official','approved','fixture permission',true,true);
set local role authenticated;
select set_config('request.jwt.claim.sub','11000000-0000-0000-0000-000000000001',true);
do $$begin
 begin perform public.import_editorial('[]');raise exception 'MFA bypass';exception when raise_exception then if sqlerrm<>'Admin MFA required' then raise;end if;end;
end$$;
select set_config('request.jwt.claims','{"aal":"aal2","session_id":"15000000-0000-0000-0000-000000000001"}',true);
update public.sources set ai_allowed=true,ai_reference='test-only AI processing approval' where key='batch';
do $$declare rows jsonb:='[
 {"source":"batch","verified":true,"checkedAt":"2020-01-01T00:00:00Z","url":"https://example.invalid/a","title":"Fixture","type":"news","date":"2020-01-01","category":"federal_reserve","summary":"Fixture","impact":"Fixture"},
 {"source":"batch","verified":true,"checkedAt":"2020-01-01T00:00:00Z","url":"https://example.invalid/b","title":"Fixture","type":"event","date":"2020-01-01","key":"fixture","region":"india"},
 {"source":"batch","verified":true,"checkedAt":"2020-01-01T00:00:00Z","url":"https://example.invalid/c","title":"Fixture","type":"filing","announcedAt":"2020-01-01T00:00:00Z","company":"Fixture","category":"results","summary":"Fixture"}]';
 b jsonb; id uuid;
begin
 b:=public.import_editorial(rows,true);
 if b->>'accepted'<>'3' or exists(select from public.filings where title='Fixture') then raise exception 'Dry run broken %',b;end if;
 if (rows->0->>'category')<>'federal_reserve' then raise exception 'Underscore category fixture missing';end if;
 b:=public.import_editorial(jsonb_set(rows,'{0,category}','"Bad Category"'),true);
 if b->>'record'<>'1' or b->>'field'<>'category' or b->>'error' not like 'Record 1, field category:%' then raise exception 'Precise category error missing %',b;end if;
 b:=public.import_editorial(rows,false);
 if b->>'accepted'<>'3' then raise exception 'Apply broken %',b;end if;
 id:=(b->>'batch')::uuid;
 b:=public.import_editorial(rows,false);
 if b->>'skipped'<>'3' then raise exception 'Duplicate %',b;end if;
 if public.import_editorial(jsonb_set(rows,'{1,url}','"https://example.invalid.evil/x"'))->>'error' is null then raise exception 'Host allowed';end if;
 if public.import_editorial(jsonb_set(rows,'{1,verified}','false'))->>'error' is null then raise exception 'Unverified accepted';end if;
 delete from public.filings where title='Fixture';if found then raise exception 'Direct deletion';end if;
 update public.filings set title='Reviewed fixture' where title='Fixture';
 if public.undo_editorial_batch(id)<>2 or public.undo_editorial_batch(id)<>0 then raise exception 'Rollback broken';end if;
 if not exists(select from public.filings where title='Reviewed fixture') then raise exception 'Edited row lost';end if;
 rows:='[{"source":"issues","verified":true,"checkedAt":"2020-01-01T00:00:00Z","url":"https://www.sebi.gov.in/fixture","type":"ipo","slug":"test-offer","segment":"sme","title":"Private fixture","open":"2020-01-01","close":"2020-01-03","rhp":"https://www.sebi.gov.in/test.pdf","references":[{"page":1,"topic":"Fixture","excerpt":"Fixture"}]}]';
 if public.import_editorial(rows)->>'error' is null then raise exception 'Pending source allowed';end if;
 update public.sources set authorization_status='approved',is_enabled=true,public_display_allowed=true,authorization_reference='test only' where key='issues';
 b:=public.import_editorial(rows);
 if b->>'accepted'<>'1' then raise exception 'IPO check %',b;end if;
 update public.sources set authorized_until=now()-interval '1 day' where key='issues';
 if public.import_editorial(rows,false)->>'error' is null then raise exception 'Expired permission accepted';end if;
 update public.sources set ai_allowed=false,ai_reference=null where key='batch';
 rows:='[{"source":"batch","verified":true,"checkedAt":"2020-01-01T00:00:00Z","url":"https://example.invalid/ai-restricted","title":"Private review","type":"news","date":"2020-01-01","category":"federal_reserve","summary":"Fixture summary","impact":"Fixture impact"}]';
 b:=public.import_editorial(rows,true);
 if b->>'record'<>'1' or b->>'field'<>'source' or b->>'error' not like '%does not authorize AI-generated news processing%' then raise exception 'AI source permission was not enforced %',b;end if;
 update public.sources set authorization_status='approved',is_enabled=true,public_display_allowed=true,authorization_reference='test-only scope: Fed FOMC schedule for public display and release metadata for private review' where key='fed';
 rows:='[{"source":"fed","verified":true,"checkedAt":"2020-01-01T00:00:00Z","url":"https://www.federalreserve.gov/newsevents/pressreleases/monetary20261209a.htm","title":"Private Fed review","type":"news","date":"2020-01-01","category":"federal_reserve","summary":"AI generated summary","impact":"AI generated impact"}]';
 b:=public.import_editorial(rows,true);
 if b->>'record'<>'1' or b->>'field'<>'source' or b->>'error' not like '%outside the approved scope%' then raise exception 'Fed news scope was not enforced %',b;end if;
 rows:='[{"source":"fed","verified":true,"checkedAt":"2020-01-01T00:00:00Z","url":"https://www.federalreserve.gov/monetarypolicy/fomccalendars.htm","title":"Fed policy decision schedule","type":"event","date":"2027-01-28","time":"00:30","key":"fed-meeting-fixture","region":"international","importance":"high"}]';
 b:=public.import_editorial(rows,true);
 if b->>'accepted'<>'1' or b->>'error' is not null then raise exception 'Authorized Fed schedule dry run rejected %',b;end if;
end$$;
rollback;
