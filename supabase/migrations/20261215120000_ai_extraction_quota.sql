-- Administrator-requested Gemini extraction from filing and offer-document text.
-- The model output only prefills the editor. No record is written by this path.
-- Extraction attempts share the existing daily and monthly AI ceilings with news drafts.
create table public.ai_extractions(
 id uuid primary key default gen_random_uuid(),
 actor uuid default auth.uid() references auth.users(id) on delete set null,
 source_id uuid not null references public.sources(id),
 kind text not null check(kind in('filing','ipo')),
 model text not null check(model in('gemini-3.1-flash-lite','gemini-3.5-flash-lite')),
 input_sha256 text not null check(input_sha256~'^[0-9a-f]{64}$'),
 state text not null default 'reserved' check(state in('reserved','extracted','rejected','failed')),
 error_code text check(error_code is null or error_code~'^[A-Z_]{1,60}$'),
 input_tokens int check(input_tokens is null or input_tokens>=0),
 output_tokens int check(output_tokens is null or output_tokens>=0),
 created_at timestamptz not null default now(),
 finished_at timestamptz);
create index ai_extraction_time on public.ai_extractions(created_at);
alter table public.ai_extractions enable row level security;
revoke all on public.ai_extractions from public,anon,authenticated,service_role;
grant select on public.ai_extractions to authenticated;
create policy admin_ai_extractions on public.ai_extractions for select to authenticated using((select public.is_admin()));

create function filing_private.ai_month_usage(d date,out count_day int,out count_month int,out spent numeric)
language sql stable security definer set search_path='' as $$
 select count(*)filter(where created_at>=d::timestamp at time zone 'Asia/Kolkata')::int,count(*)::int,coalesce(sum(inr),0)
 from(select created_at,reserved_inr inr from public.ai_usage
      union all select created_at,0 from public.ai_extractions) u
 where created_at>=date_trunc('month',d::timestamp) at time zone 'Asia/Kolkata'
$$;
revoke all on function filing_private.ai_month_usage(date) from public,anon,authenticated;

-- Same checks as before, now counting extraction attempts too.
create or replace function public.reserve_draft(p_id uuid,p_model text,p_inr numeric) returns boolean language plpgsql security invoker set search_path='' as $$
declare limits jsonb; d date:=(now() at time zone 'Asia/Kolkata')::date; count_day int;count_month int;spent numeric;
begin
 perform pg_advisory_xact_lock(572382);
 select value into limits from public.site_settings where key='operations' for share;
 if limits->>'ai' is distinct from 'true' or limits->>'collect' is distinct from 'true' or p_inr<0 or p_inr>1500 or p_model not in ('gemini-3.1-flash-lite','gemini-3.5-flash-lite') then return false;end if;
 if not exists(select from public.articles a join public.sources s on s.id=a.source_id
 where a.id=p_id and a.status='draft' and a.collected_at is not null and s.ai_allowed and filing_private.source_allowed(s.id)) then return false; end if;
 select u.count_day,u.count_month,u.spent into count_day,count_month,spent from filing_private.ai_month_usage(d) u;
 if count_day>=50 or count_month>=coalesce((limits->>'monthly_calls')::int,0) or spent+p_inr>least(1500,coalesce((limits->>'monthly_inr')::numeric,0)) then return false;end if;
 insert into public.ai_usage(article_id,model,reserved_inr) values(p_id,p_model,p_inr) on conflict do nothing;
 return found;
end $$;
revoke all on function public.reserve_draft(uuid,text,numeric) from public,anon,authenticated;
grant execute on function public.reserve_draft(uuid,text,numeric) to service_role;
grant execute on function filing_private.ai_month_usage(date) to service_role;

-- Requires an MFA administrator, the operations AI switch and a source whose AI
-- use is approved with a written reference. Display permission is not required:
-- the output stays private until an editor saves and verifies a record.
create function public.reserve_extraction(p_source uuid,p_kind text,p_model text,p_sha256 text) returns uuid
language plpgsql security definer set search_path='' as $$
declare limits jsonb; d date:=(now() at time zone 'Asia/Kolkata')::date; u record; rid uuid;
begin
 if not filing_private.admin_session() then raise exception 'Admin MFA required';end if;
 perform pg_advisory_xact_lock(572382);
 select value into limits from public.site_settings where key='operations' for share;
 if limits->>'ai' is distinct from 'true' or p_kind not in('filing','ipo')
  or p_model not in('gemini-3.1-flash-lite','gemini-3.5-flash-lite') then return null;end if;
 if not exists(select from public.sources s where s.id=p_source and s.ai_allowed and s.is_enabled
  and s.authorization_status='approved' and nullif(trim(s.ai_reference),'') is not null
  and (s.authorized_until is null or s.authorized_until>now())) then return null;end if;
 select * into u from filing_private.ai_month_usage(d);
 if u.count_day>=50 or u.count_month>=coalesce((limits->>'monthly_calls')::int,0) then return null;end if;
 insert into public.ai_extractions(source_id,kind,model,input_sha256) values(p_source,p_kind,p_model,p_sha256) returning id into rid;
 return rid;
end $$;

-- Only the reserving administrator can close a reservation, once.
create function public.finish_extraction(p_id uuid,p_state text,p_error text,p_input int,p_output int) returns boolean
language plpgsql security definer set search_path='' as $$
begin
 if not filing_private.admin_session() then raise exception 'Admin MFA required';end if;
 update public.ai_extractions set state=p_state,error_code=p_error,input_tokens=p_input,output_tokens=p_output,finished_at=now()
 where id=p_id and actor=auth.uid() and state='reserved' and p_state in('extracted','rejected','failed');
 return found;
end $$;
revoke all on function public.reserve_extraction(uuid,text,text,text),public.finish_extraction(uuid,text,text,int,int) from public,anon;
grant execute on function public.reserve_extraction(uuid,text,text,text),public.finish_extraction(uuid,text,text,int,int) to authenticated;
