begin;
insert into auth.users(id,invited_at) values('12000000-0000-0000-0000-000000000001',now());
insert into public.sources(key,name,homepage_url,reliability,authorization_status,authorization_reference,public_display_allowed,is_enabled,ai_allowed,ai_reference)
 values('autopub','Auto test source','https://example.invalid/home','official','approved','fixture permission',true,true,true,'fixture AI approval'),
       ('manualonly','Manual source','https://manual.invalid','official','approved','fixture permission',true,true,true,'fixture AI approval');
-- An ordinary signed-in user cannot call the function at all.
set local role authenticated;
select set_config('request.jwt.claim.sub','12000000-0000-0000-0000-000000000001',true);
select set_config('request.jwt.claims','{"role":"authenticated"}',true);
do $$begin
 begin perform public.auto_publish_editorial('[]'); raise exception 'Authenticated call allowed';
 exception when insufficient_privilege then null; end;
end$$;
reset role;
set local role service_role;
select set_config('request.jwt.claim.sub','',true);
select set_config('request.jwt.claims','{"role":"service_role"}',true);
do $$declare
 rows jsonb:=jsonb_build_array(jsonb_build_object('type','news','source','autopub','url','https://example.invalid/a','title','Fixture headline','verified',true,
  'checkedAt',to_char(now() at time zone 'UTC' - interval '5 minutes','YYYY-MM-DD"T"HH24:MI:SS"Z"'),'date',to_char(now() at time zone 'Asia/Kolkata','YYYY-MM-DD'),
  'category','economy','summary','Fixture summary','impact','Fixture impact','company','Fixture Ltd'));
 b jsonb;
begin
 -- Flag off: refused.
 begin perform public.auto_publish_editorial(rows); raise exception 'Flag bypass';
 exception when raise_exception then if sqlerrm<>'Automatic publication is switched off' then raise; end if; end;
 update public.feature_flags set enabled=true where key='auto_publish';
 -- Flag on but source not opted in: refused, nothing written.
 b:=public.auto_publish_editorial(rows);
 if b->>'field'<>'source' or b->>'published'<>'0' then raise exception 'Unopted source accepted %',b; end if;
 update public.sources set auto_publish=true where key='autopub';
 b:=public.auto_publish_editorial(rows);
 if b->>'published'<>'1' or b->>'error' is not null then raise exception 'Publish failed %',b; end if;
 if not exists(select from public.articles where source_url='https://example.invalid/a' and status='published' and published_at<=now()
   and verified_at is not null and source_published_at<=now() and ai_generated) then raise exception 'Article not published correctly'; end if;
 -- Same URL again: deduplicated.
 b:=public.auto_publish_editorial(rows);
 if b->>'skipped'<>'1' or b->>'published'<>'0' then raise exception 'Duplicate published %',b; end if;
 -- Validation: wrong host, stale evidence, non-news, forbidden field, unopted source in a mixed batch (all-or-nothing).
 if public.auto_publish_editorial(jsonb_set(rows,'{0,url}','"https://example.invalid.evil/x"'))->>'field'<>'url' then raise exception 'Host allowed'; end if;
 if public.auto_publish_editorial(jsonb_set(jsonb_set(rows,'{0,url}','"https://example.invalid/old"'),'{0,checkedAt}','"2020-01-01T00:00:00Z"'))->>'field'<>'checkedAt' then raise exception 'Stale evidence allowed'; end if;
 if public.auto_publish_editorial(jsonb_set(rows,'{0,type}','"event"'))->>'field'<>'type' then raise exception 'Non-news allowed'; end if;
 if public.auto_publish_editorial(jsonb_set(rows,'{0,status}','"draft"'))->>'error' is null then raise exception 'Forbidden field allowed'; end if;
 b:=public.auto_publish_editorial(jsonb_set(rows,'{0,url}','"https://example.invalid/b"')||jsonb_set(jsonb_set(rows,'{0,url}','"https://manual.invalid/c"'),'{0,source}','"manualonly"'));
 if b->>'record'<>'2' or exists(select from public.articles where source_url='https://example.invalid/b') then raise exception 'Partial batch written %',b; end if;
 -- Revoking AI permission or the source permission stops publication.
 update public.sources set auto_publish=false where key='autopub';
 if public.auto_publish_editorial(jsonb_set(rows,'{0,url}','"https://example.invalid/d"'))->>'field'<>'source' then raise exception 'Opt-out ignored'; end if;
 begin update public.sources set ai_allowed=false,auto_publish=true where key='autopub'; raise exception 'Constraint missing';
 exception when check_violation then null; end;
 -- Direct writes from the service role cannot publish; only the audited function can.
 update public.feature_flags set enabled=false where key='auto_publish';
 begin
  insert into public.articles(source_id,source_url,slug,dedupe_key,headline,summary,what_happened,why_it_matters,source_day,category,status,ai_generated,collected_at,verified_at,source_published_at,published_at)
  select id,'https://example.invalid/e','desk-direct','direct','x','x','x','x',current_date,'economy','published',true,now(),now(),now(),now() from public.sources where key='autopub';
  raise exception 'Direct publish allowed';
 exception when others then if sqlerrm='Direct publish allowed' then raise; end if; end;
end$$;
reset role;
do $$begin
 if not exists(select from public.editorial_batches where action='auto_publish' and actor is null and items->0->>'source'='autopub') then raise exception 'No audit row'; end if;
 if (select count(*) from public.editorial_batches where action='error')<5 then raise exception 'Refusals not recorded'; end if;
end$$;
rollback;
