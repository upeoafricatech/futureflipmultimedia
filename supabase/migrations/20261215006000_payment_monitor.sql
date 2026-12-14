-- Retain bounded operational metadata only. Never persist request bodies,
-- signatures, secrets or customer contact details in the delivery history.
create table private.gateway_activity (
 id uuid primary key default gen_random_uuid(),
 created_at timestamptz not null default clock_timestamp(),
 mode text check(mode in ('live','sandbox')),
 category text not null check(category in ('webhook','check','receipt','test')),
 actor uuid, actor_email text, code text, session_id text, event_id text, event_name text,
 result text not null, finished_at timestamptz,
 check(length(session_id)<=128 and length(event_id)<=150 and length(event_name)<=64),
 check((category='webhook')=(actor is null))
);
alter table private.gateway_activity enable row level security;
create policy internal_only on private.gateway_activity for all using(false) with check(false);
revoke all on private.gateway_activity from public,anon,authenticated,service_role;
create index activity_recent on private.gateway_activity(mode,category,created_at desc);
create index activity_session on private.gateway_activity(session_id,created_at desc);
create index activity_order on private.gateway_activity(code,created_at desc);
create index activity_event on private.gateway_activity(mode,event_id,created_at);
create index hosted_monitor on private.hosted_checkouts(mode,created_at desc);

create function public.log_gateway_delivery(p_mode text,p_session text,p_event text,p_name text,p_result text)
returns void language plpgsql security definer set search_path='' as $$
begin
 if p_mode is null or p_session is null or p_event is null or p_name is null or
 p_name not in ('checkout_session.completed','checkout_session.cancelled','checkout_session.expired')
 or p_result not in ('completed','expired','cancelled','exception','pending','failed','issued','rejected','used') then raise exception 'Invalid delivery';end if;
 insert into private.gateway_activity(mode,category,session_id,event_id,event_name,result,finished_at)
 values(p_mode,'webhook',p_session,p_event,p_name,p_result,clock_timestamp());
end $$;

-- Reserve an action before making a network call. Lock by payment or
-- checkout so two concurrent browser submissions cannot send two receipts.
create function public.start_gateway_action(p_action text,p_target text)
returns jsonb language plpgsql security definer set search_path='' as $$
declare
 h private.hosted_checkouts; a private.gateway_activity; p private.finance_rows;
begin
 if not public.is_owner() then raise exception 'Owner required';end if;
 if p_target is null or length(p_target)>64 then raise exception 'Invalid target';end if;
 perform pg_advisory_xact_lock(hashtextextended(p_action||p_target,42));
 if p_action='receipt' then
  select * into strict p from private.finance_rows where code=p_target and status in ('paid','refunded') and email is not null;
  select * into h from private.hosted_checkouts where kind=p.kind and source_id=p.source_id and state='completed';
  if exists(select from private.gateway_activity where category='receipt' and code=p.code
    and created_at>now()-interval '1 minute') then raise exception 'cooldown';end if;
 elsif p_action='check' then
  select * into strict h from private.hosted_checkouts where id=p_target::uuid and session_id is not null and state='pending';
  select * into p from private.finance_rows where kind=h.kind and source_id=h.source_id;
  if exists(select from private.gateway_activity where category='check' and session_id=h.session_id
    and created_at>now()-interval '15 seconds') then raise exception 'cooldown';end if;
 elsif p_action='test' and p_target in ('sandbox','live') then
  h.mode:=p_target;
  if exists(select from private.gateway_activity where category='test' and mode=h.mode
    and created_at>now()-interval '15 seconds') then raise exception 'cooldown';end if;
 else raise exception 'Invalid action';end if;
 insert into private.gateway_activity(mode,category,actor,actor_email,code,session_id,result)
 values(h.mode,p_action,auth.uid(),(select email from public.console_profiles where id=auth.uid()),p.code,h.session_id,'started') returning * into a;
 insert into private.console_activity(actor_id,actor_email,area,subject_id,subject,action,fields,new_value)
 values(a.actor,a.actor_email,'payment_operations',coalesce(p.source_id,h.source_id,a.id)::text,
 coalesce(p.title,h.title,'Monime '||h.mode),case p_action when 'receipt' then 'Resend receipt' when 'test' then 'Test connection' else 'Check payment' end,
 array[]::text[],'Started');
 return jsonb_build_object('id',a.id,'session',h.session_id,'mode',h.mode,'email',case when p_action='receipt' then p.email end);
end $$;
create function public.finish_gateway_action(p_id uuid,p_result text)
returns void language plpgsql security definer set search_path='' as $$
declare a private.gateway_activity;
begin
 update private.gateway_activity set result=p_result,finished_at=clock_timestamp()
 where id=p_id and finished_at is null and category<>'webhook' and (
 p_result='failed' or (category='test' and p_result in ('connected','denied','unconfigured','unavailable'))
 or (category='receipt' and p_result='accepted')
 or (category='check' and p_result in ('completed','expired','cancelled','exception','pending','unconfigured')))
 returning * into strict a;
 insert into private.console_activity(actor_id,actor_email,area,subject_id,subject,action,fields,new_value)
 select a.actor,a.actor_email,'payment_operations',coalesce(p.source_id,h.source_id,a.id)::text,coalesce(p.title,h.title,'Monime '||a.mode),
 case a.category when 'receipt' then 'Resend receipt' when 'test' then 'Test connection' else 'Check payment' end,
 array[]::text[],a.result from (select 1) x left join private.customer_payments p on p.code=a.code
 left join private.hosted_checkouts h on h.session_id=a.session_id;
end $$;

create function public.gateway_monitor(p_mode text,p_view text,p_query text,p_page integer,p_issues boolean)
returns jsonb language plpgsql stable security definer set search_path='' as $$
declare report jsonb;
begin
 if not public.is_owner() then raise exception 'Owner required';end if;
 if p_mode not in ('live','sandbox') or p_view not in ('sessions','webhooks','summary') or length(p_query)>150
 or p_page not between 1 and 100000 then raise exception 'Invalid filters';end if;
 with attempts as (
  select h.id,h.mode,h.created_at,h.session_id,h.title,h.kind,h.state,h.minor,h.resolved_at,h.source_id,p.code
  from private.hosted_checkouts h left join private.customer_payments p on p.kind=h.kind and p.source_id=h.source_id
  where h.mode=p_mode
 ), events as (
  select a.id,a.created_at,a.event_id,a.event_name,a.session_id,a.result,h.title,h.code,h.id as attempt,h.state,
  exists(select from private.gateway_activity b where b.mode=p_mode and b.event_id=a.event_id and b.created_at<a.created_at) repeated
  from private.gateway_activity a left join attempts h on h.session_id=a.session_id where a.mode=p_mode and a.category='webhook'
 ), items as (
  select h.created_at,h.id,to_jsonb(h)||jsonb_build_object('last_check',(
    select jsonb_build_object('stamp',created_at,'result',result) from private.gateway_activity where category='check'
    and session_id=h.session_id order by created_at desc limit 1)) as item
  from attempts h where p_view='sessions' and (not p_issues or h.state in ('pending','exception'))
    and strpos(lower(concat_ws(' ',h.session_id,h.code,h.title,h.id)),lower(p_query))>0
  union all
  select e.created_at,e.id,to_jsonb(e) from events e where p_view='webhooks' and (not p_issues or e.result in ('failed','exception','pending'))
    and strpos(lower(concat_ws(' ',e.session_id,e.event_id,e.code,e.title,e.event_name)),lower(p_query))>0
 ), page as (select * from items order by created_at desc,id desc limit 21 offset (p_page-1)*20)
 select jsonb_build_object(
 'pending',(select count(*) from attempts where state='pending'),
 'exceptions',(select count(*) from attempts where state='exception'),
 'failed',(select count(*) from events where result='failed' and created_at>=now()-interval '24 hours'),
 'last',(select max(created_at) from events where result not in ('failed','pending')),
 'test',(select jsonb_build_object('stamp',created_at,'result',result) from private.gateway_activity where category='test' and mode=p_mode order by created_at desc limit 1),
 'rows',coalesce((select jsonb_agg(item order by created_at desc,id desc) from page),'[]')) into report;
 return report;
end $$;

-- Fetch only the visible page of payment metadata, including manual receipt resends.
create function public.payment_operations(p_codes text[]) returns jsonb language plpgsql stable security definer set search_path='' as $$
begin
 if not public.is_owner() or cardinality(p_codes)>25 then raise exception 'Owner required';end if;
 return (select coalesce(jsonb_object_agg(p.code,jsonb_build_object(
 'attempt',h.id,'session',h.session_id,'mode',h.mode,'state',h.state,'resolved',h.resolved_at,
 'history',coalesce((select jsonb_agg(to_jsonb(x) order by x.created_at desc) from
 (select a.created_at,a.category,a.actor_email,a.result from private.gateway_activity a
 where a.code=p.code or a.session_id=h.session_id order by a.created_at desc limit 8) x),'[]')
 )),'{}') from private.customer_payments p left join lateral
 (select * from private.hosted_checkouts where source_id=p.source_id and kind=p.kind order by created_at desc limit 1) h on p.method='Monime'
 where p.code=any(p_codes));
end $$;
revoke all on function public.log_gateway_delivery(text,text,text,text,text),public.finish_gateway_action(uuid,text),
 public.start_gateway_action(text,text),public.gateway_monitor(text,text,text,integer,boolean),public.payment_operations(text[])
 from public,anon,authenticated,service_role;
grant execute on function public.log_gateway_delivery(text,text,text,text,text),public.finish_gateway_action(uuid,text) to service_role;
grant execute on function public.start_gateway_action(text,text),public.gateway_monitor(text,text,text,integer,boolean),public.payment_operations(text[]) to authenticated;

-- Keep sandbox rows inspectable for support without including them in revenue.
create or replace function public.finance_list(p_filter jsonb,p_page integer) returns jsonb language plpgsql stable security definer set search_path='' as $$
declare result jsonb; f jsonb:=coalesce(p_filter,'{}'); page_size int:=case when p_page=0 then 500 else 25 end;
begin
 if not public.can_review_payments() or (p_page=0 and not public.is_owner()) then raise exception 'Payment access required';end if;
 with matched as materialized (
 select * from private.finance_rows p where
 (public.is_owner() or (p.status='review' and p.method is distinct from 'Monime'))
 and (not(f?'code') or p.code=f->>'code')
 and (not(f?'source') or p.source_id=(f->>'source')::uuid)
 and (not(f?'kind') or p.kind=f->>'kind')
 and (not(f?'method') or p.method=f->>'method')
 and (not(f?'buyer') or p.guest=(f->>'buyer'='guest'))
 and (not(f?'flag') or p.duplicate or p.mismatch)
 and (not(f?'from') or p.created_at >= (f->>'from')::date at time zone 'UTC')
 and (not(f?'to') or p.created_at < ((f->>'to')::date+1)::timestamp at time zone 'UTC')
 and (not(f?'q') or strpos(lower(concat_ws(' ',p.customer,p.email,p.reference,p.code,p.title)),lower(f->>'q'))>0)
 ), filtered as (
 select * from matched where not(f?'status') or status=f->>'status'
 ), items as (
 select * from filtered order by created_at desc,code limit page_size
 offset (case when p_page=0 then greatest(0,(f->>'offset')::int) else greatest(0,p_page-1)*page_size end)
 )
 select jsonb_build_object('count',(select count(*) from filtered),
 'counts',(select coalesce(jsonb_object_agg(status,n),'{}') from (select status,count(*) n from matched group by status) x),
 'totals',(select coalesce(jsonb_agg(to_jsonb(x) order by currency),'[]') from
 (select currency,sum(case when status in ('paid','refunded') then amount_minor else 0 end) gross,
 sum(case when status='review' then amount_minor else 0 end) review,
 sum(case when status='refunded' then amount_minor else 0 end) refunded from matched m
 where not exists (select 1 from private.hosted_checkouts h
   where h.mode='sandbox' and h.kind=m.kind and h.source_id=m.source_id
     and m.reference='TEST-'||h.id::text)
 group by currency) x),
 'rows',(select coalesce(jsonb_agg(jsonb_build_object('code',p.code,'kind',p.kind,'title',p.title,'source',p.source_id,
 'destination',p.destination,'minor',p.amount_minor,'currency',p.currency,'method',p.method,'reference',p.reference,
 'status',p.status,'created',p.created_at,'paid',p.paid_at,'refunded',p.refunded_at,'customer',p.customer,
 'email',p.email,'guest',p.guest,'duplicate',p.duplicate,'mismatch',p.mismatch,'locked',p.locked,'revision',p.revision,
 'history',case when p_page=0 then '[]'::jsonb else (select coalesce(jsonb_agg(jsonb_build_object(
 'status',u.status,'stamp',u.created_at,'reviewer',u.reviewer,'reason',u.reason,'refundRef',u.refund_reference) order by u.created_at),'[]')
 from private.payment_updates u where u.code=p.code) end,
 'previous',case when p_page=0 then '[]'::jsonb else p.history end
 ) order by p.created_at desc,p.code),'[]') from items p)) into result;
 return result;
end $$;
