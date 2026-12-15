begin;
insert into public.sources(key,name,homepage_url,reliability,authorization_status,authorization_reference,public_display_allowed,is_enabled,ai_allowed,ai_reference)
 values('agent_src','Agent test source','https://agent.invalid/home','official','approved','fixture permission',true,true,true,'fixture AI approval'),
       ('agent_noai','Agent test no AI','https://noai.invalid/','official','approved','fixture permission',true,true,false,null);
do $$declare
 base jsonb:='{"type":"news","source":"agent_src","verified":true,"checkedAt":"2020-01-01T00:00:00Z","date":"2020-01-01","category":"economy","summary":"Fixture summary","impact":"Fixture impact"}';
 b jsonb;
begin
 -- Flag off: drafts only, labelled AI, logged as an agent batch.
 b:=filing_private.agent_import(jsonb_build_array(base||'{"url":"https://agent.invalid/a","title":"Draft one"}'));
 if b->>'accepted'<>'1' or b->>'published'<>'0' then raise exception 'Draft import broken %',b;end if;
 if not exists(select from public.articles where source_url='https://agent.invalid/a' and status='draft' and ai_generated and not published_by_agent and published_at is null)
  then raise exception 'Draft row wrong';end if;
 if not exists(select from public.articles where source_url='https://agent.invalid/a' and slug ~ '^draft-one-[0-9a-f]{8}$') then raise exception 'Readable slug missing';end if;
 if not exists(select from public.editorial_batches where id=(b->>'batch')::uuid and action='agent_import' and actor is null) then raise exception 'Audit missing';end if;
 -- Duplicate URL is skipped.
 b:=filing_private.agent_import(jsonb_build_array(base||'{"url":"https://agent.invalid/a","title":"Draft one again"}'));
 if b->>'skipped'<>'1' or b->>'accepted'<>'0' then raise exception 'Dedupe broken %',b;end if;
 -- Bad records are reported per record without blocking good ones.
 b:=filing_private.agent_import(jsonb_build_array(
  base||'{"url":"https://evil.invalid/x","title":"Wrong host"}',
  base||'{"url":"https://agent.invalid/b","title":"Good"}',
  base||'{"source":"agent_noai","url":"https://noai.invalid/c","title":"No AI permission"}',
  base||'{"url":"https://agent.invalid/d","title":"Future","date":"2999-01-01"}',
  base||'{"url":"https://agent.invalid/e","title":"Extra","status":"published"}',
  base||'{"url":"https://agent.invalid/f","title":"Event","type":"event"}'));
 if b->>'accepted'<>'1' or jsonb_array_length(b->'errors')<>5 then raise exception 'Per-record validation broken %',b;end if;
 if (b->'errors'->0->>'field')<>'url' or (b->'errors'->1->>'message') not like '%AI-generated%' then raise exception 'Error detail wrong %',b;end if;
 -- Flag on: publishes with the agent marker.
 update public.feature_flags set enabled=true where key='agent_auto_publish';
 b:=filing_private.agent_import(jsonb_build_array(base||'{"url":"https://agent.invalid/g","title":"Live"}'));
 if b->>'published'<>'1' then raise exception 'Publish broken %',b;end if;
 if not exists(select from public.articles where source_url='https://agent.invalid/g' and status='published' and published_by_agent and published_at is not null and verified_at is not null)
  then raise exception 'Published row wrong';end if;
 if current_setting('filing.agent_publish',true)<>'off' then raise exception 'Publish setting leaked';end if;
 -- Without the agent function, a collected article still cannot be published outside admin MFA.
 begin
  update public.articles set status='published',published_at=now() where source_url='https://agent.invalid/a';
  raise exception 'Bypass';
 exception when raise_exception then if sqlerrm='Bypass' then raise; end if; end;
 begin
  insert into public.articles(source_id,source_url,slug,dedupe_key,headline,summary,category,published_by_agent)
   select id,'https://agent.invalid/h','fixture-h','fixture-h','x','x','economy',true from public.sources where key='agent_src';
  raise exception 'Marker forged';
 exception when raise_exception then if sqlerrm<>'Agent publication marker is reserved' then raise; end if; end;
 update public.feature_flags set enabled=false where key='agent_auto_publish';
end$$;
-- API roles cannot call the agent path.
set local role authenticated;
do $$begin
 perform filing_private.agent_import('[]');
 raise exception 'Agent path exposed';
exception when insufficient_privilege then null; when invalid_schema_name then null;
end$$;
reset role;
set local role service_role;
do $$begin
 perform filing_private.agent_import('[]');
 raise exception 'Agent path exposed to service role';
exception when insufficient_privilege then null; when invalid_schema_name then null;
end$$;
rollback;
select 'PASS agent intake: drafts, dedupe, per-record validation, gated publish, marker and role locks';
