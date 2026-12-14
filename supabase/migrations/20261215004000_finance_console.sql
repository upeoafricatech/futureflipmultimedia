-- The payment projection remains derived from tickets, votes and enrolments.
create table private.payment_reviewers(
 id uuid primary key references public.console_profiles(id) on delete cascade,
 granted_by uuid not null, created_at timestamptz not null default now()
);
create table private.payment_updates(
 id uuid primary key default gen_random_uuid(),
 code text not null references private.customer_payments(code),
 status text not null, actor uuid, reviewer text, reason text, refund_reference text,
 created_at timestamptz not null default clock_timestamp(), read_at timestamptz,
 unique(code,id)
);
alter table private.payment_reviewers enable row level security;
alter table private.payment_updates enable row level security;
create policy internal_only on private.payment_reviewers for all using(false) with check(false);
create policy internal_only on private.payment_updates for all using(false) with check(false);
revoke all on private.payment_updates, private.payment_reviewers from public,anon,authenticated,service_role;
create unique index distinct_refund on private.payment_updates(lower(trim(refund_reference))) where refund_reference is not null;
create index payment_changes on private.payment_updates(code,created_at desc);
create index payment_reference_check on private.customer_payments(lower(trim(reference))) where reference is not null;
create trigger log_payment_permission after insert or delete on private.payment_reviewers for each row execute function private.record_console_activity();

create function public.can_review_payments() returns boolean language sql stable security definer set search_path='' as $$
 select public.is_owner() or (public.can_edit() and exists(select from private.payment_reviewers where id=auth.uid()))
$$;
create function public.payment_reviewers() returns setof uuid language sql stable security definer set search_path='' as $$
 select id from private.payment_reviewers where public.is_owner()
$$;
create function public.set_payment_reviewer(p_editor uuid,p_enabled boolean) returns void language plpgsql security definer set search_path='' as $$
begin
 if not public.is_owner() or p_enabled is null then raise exception 'Owner required';end if;
 perform from public.console_profiles where id=p_editor and role='editor' for update;
 if not found then raise exception 'Select a current editor';end if;
 if p_enabled then insert into private.payment_reviewers(id,granted_by) values(p_editor,auth.uid()) on conflict do nothing;
 else delete from private.payment_reviewers where id=p_editor;end if;
end $$;
create function private.reset_payment_permission() returns trigger language plpgsql security definer set search_path='' as $$
begin
 if old.role is distinct from new.role or old.email is distinct from new.email then
 delete from private.payment_reviewers where id=old.id;
 end if;
 return null;
end $$;
create trigger reset_payment_permission after update of role,email on public.console_profiles for each row execute function private.reset_payment_permission();

-- Keep existing domain decisions as the only source of fulfilment. Remove
-- direct execution and expose only seat management and admission separately.
revoke execute on function public.review_vote(uuid,timestamptz,boolean),public.manage_event_pass(uuid,text),
 public.review_enrollment(uuid,text,text) from public,anon,authenticated,service_role;
-- Preserve check-in and place management for previous console builds.
alter function public.manage_event_pass(uuid,text) rename to apply_event_pass;
alter function public.review_enrollment(uuid,text,text) rename to apply_enrollment;
create function public.manage_event_pass(p_pass uuid,p_action text) returns void language plpgsql security definer set search_path='' as $$
begin
 if p_action is distinct from 'checkin' then raise exception 'Open Payments for financial decisions';end if;
 perform public.apply_event_pass(p_pass,'checkin');
end $$;
create function public.review_enrollment(p_id uuid,p_action text,p_status text) returns void language plpgsql security definer set search_path='' as $$
begin
 if p_action not in ('admit','cancelled') or p_action is null then raise exception 'Open Payments for financial decisions';end if;
 perform public.apply_enrollment(p_id,p_action,p_status);
end $$;
alter table public.votes drop constraint votes_status_check;
alter table public.votes add constraint votes_status_check check(status in ('pending','counted','rejected','refunded'));

-- A returned ticket releases its inventory via the existing rejected state.
-- An issued timestamp distinguishes it from a declined request. A refunded
-- ballot is terminal so the tally excludes it and it cannot be resubmitted.
create function private.refund_projection() returns trigger language plpgsql set search_path='' as $$
begin
 if old.status='paid' and new.status='rejected' and old.kind in ('ticket','vote') then
 new.status:='refunded'; new.refunded_at:=clock_timestamp();
 end if;
 return new;
end $$;
create trigger projection_refund before update on private.customer_payments for each row execute function private.refund_projection();

create function private.payment_notice() returns trigger language plpgsql security definer set search_path='' as $$
begin
 if new.status in ('paid','rejected','refunded','cancelled') and old.status is distinct from new.status then
 insert into private.payment_updates(code,status,actor,reviewer,reason,refund_reference)
 values(new.code,new.status,auth.uid(),(select email from public.console_profiles where id=auth.uid()),
 nullif(current_setting('futureflip.payment_reason',true),''),
 nullif(current_setting('futureflip.refund_reference',true),''));
 end if;
 return null;
end $$;
create trigger payment_notice after update on private.customer_payments for each row execute function private.payment_notice();
create function public.payment_notifications() returns jsonb language sql stable security definer set search_path='' as $$
 select coalesce(jsonb_agg(jsonb_build_object('id',u.id,'code',u.code,'title',p.title,'status',u.status,
 'reason',u.reason,'stamp',u.created_at,'unread',u.read_at is null) order by u.created_at desc),'[]')
 from private.payment_updates u join private.customer_payments p using(code)
 where not p.guest and p.kind<>'class' and p.owner_id=auth.uid() and public.is_active_member()
$$;
create function public.read_payment_notification(p_id uuid) returns boolean language plpgsql security definer set search_path='' as $$
begin
 update private.payment_updates u set read_at=coalesce(u.read_at,now()) from private.customer_payments p
 where u.id=p_id and u.code=p.code and not p.guest and p.owner_id=auth.uid() and public.is_active_member();
 return found;
end $$;

create view private.finance_rows as
 select p.*,jsonb_array_length(p.history) revision,
 case when p.guest then g.email else a.email end as email,
 coalesce(nullif(t.holder,''),nullif(e.member_name,''),nullif(m.full_name,'')) customer,
 coalesce(t.event_id,p.destination) as parent,
 (p.reference is not null and exists(select from private.customer_payments x where x.code<>p.code
 and x.status in ('review','paid','refunded') and lower(trim(x.reference))=lower(trim(p.reference)))) as duplicate,
 (s.amount_minor is distinct from p.amount_minor or s.currency is distinct from p.currency) mismatch,
 case when p.method='Monime' then 'Provider managed'
 when p.status='paid' and p.kind='ticket' and t.state is distinct from 'issued' then 'Ticket already used or unavailable'
 when p.kind='vote' and r.show_results then 'Results already published'
 when p.status='review' and p.kind='class' and c.status not in ('open','closed') then 'Class unavailable'
 end as locked
 from private.customer_payments p
 left join private.payment_sources s on s.source_id=p.source_id and s.kind=p.kind
 left join auth.users a on not p.guest and a.id=p.owner_id
 left join public.profiles m on m.id=a.id
 left join private.guests g on p.guest and g.id=p.owner_id
 left join public.event_passes t on p.kind='ticket' and t.id=p.source_id
 left join public.enrollments e on p.kind='class' and e.id=p.source_id
 left join public.masterclasses c on c.id=e.class_id
 left join public.voting_rounds r on p.kind='vote' and r.id=p.destination;
revoke all on private.finance_rows from public,anon,authenticated,service_role;

create function public.finance_list(p_filter jsonb,p_page integer) returns jsonb language plpgsql stable security definer set search_path='' as $$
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
 sum(case when status='refunded' then amount_minor else 0 end) refunded from matched group by currency) x),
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

create function public.finance_decide(p_code text,p_revision int,p_action text,p_minor bigint,p_reason text,p_refund text)
returns jsonb language plpgsql security definer set search_path='' as $$
declare
 p private.finance_rows;
 approval boolean:=p_action='approve';
 reason text:=nullif(trim(p_reason),'');
 refund text:=nullif(trim(p_refund),'');
 new_state text;
begin
 if not public.can_review_payments() or p_action is null or p_action not in ('approve','reject','refund')
 or (p_action='refund' and not public.is_owner()) then raise exception 'Payment access required';end if;
 perform from private.customer_payments where code=p_code for update;
 if not found then raise exception 'Payment unavailable';end if;
 select * into strict p from private.finance_rows where code=p_code;
 if p.revision is distinct from p_revision or p.status<>(case when p_action='refund' then 'paid' else 'review' end)
 then raise exception 'Payment changed. Refresh before reviewing.';end if;
 if p.locked is not null then raise exception '%',p.locked;end if;
 if p_action<>'reject' and (p.mismatch or p_minor is distinct from p.amount_minor)
 then raise exception 'Amount mismatch. Check the source and amount received.';end if;
 if p_action<>'approve' and (reason is null or length(reason) not between 3 and 300)
 then raise exception 'Enter a reason for the customer.';end if;
 if p_action='refund' and (refund is null or length(refund) not between 3 and 100)
 then raise exception 'Enter the completed refund reference.';end if;
 if approval then
  if nullif(trim(p.reference),'') is null then raise exception 'Payment reference required';end if;
  perform pg_advisory_xact_lock(hashtextextended(lower(trim(p.reference)),0));
  if exists(select from private.customer_payments x where x.code<>p.code and x.status in ('paid','refunded')
   and lower(trim(x.reference))=lower(trim(p.reference))) then raise exception 'This reference has already been used.';end if;
 end if;
 perform set_config('futureflip.payment_reason',case when approval then '' else reason end,true);
 perform set_config('futureflip.refund_reference',case when p_action='refund' then refund else '' end,true);
 if p.kind='class' then
  perform public.apply_enrollment(p.source_id,case p_action when 'approve' then 'confirmed' when 'reject' then 'rejected' else 'refunded' end,
    case when p_action='refund' then 'confirmed' else 'submitted' end);
 elsif p.kind='ticket' then
  if p_action='refund' then
   update public.event_passes set state='rejected',reviewed_by=auth.uid() where id=p.source_id and state='issued' and checkout_mode is null;
   if not found then raise exception 'Ticket no longer refundable';end if;
  else perform public.apply_event_pass(p.source_id,p_action);end if;
 elsif p.kind='vote' then
  if p_action='refund' then
   perform from public.voting_rounds where id=p.destination and not show_results for update;
   if not found then raise exception 'Published results cannot be changed';end if;
   update public.votes set status='refunded',reviewed_by=auth.uid(),reviewed_at=now() where id=p.source_id and status='counted';
   if not found then raise exception 'Vote no longer refundable';end if;
  else perform public.review_vote(p.source_id,(select created_at from public.votes where id=p.source_id),approval);end if;
 end if;
 perform set_config('futureflip.payment_reason','',true);
 perform set_config('futureflip.refund_reference','',true);
 select status into new_state from private.customer_payments where code=p_code;
 if new_state is distinct from (case p_action when 'approve' then 'paid' when 'reject' then 'rejected' else 'refunded' end)
 then raise exception 'Payment did not update';end if;
 return jsonb_build_object('status',new_state,'email',p.email,'title',p.title,'guest',p.guest,'source',p.source_id,'kind',p.kind);
end $$;

-- Show customers the current decision reason without exposing staff details.
create or replace function private.customer_history(p_owner uuid,p_guest boolean,p_code text)
returns jsonb language sql stable set search_path='' as $$
 select coalesce(jsonb_agg(jsonb_build_object(
 'code',code,'kind',kind,'destination',destination,'title',title,'minor',amount_minor,'currency',currency,
 'method',method,'reference',reference,'status',status,'created',created_at,'paid',paid_at,'refunded',refunded_at,
 'reason',(select u.reason from private.payment_updates u where u.code=p.code and u.status=p.status order by u.created_at desc limit 1)
 ) order by created_at desc,code),'[]')
 from private.customer_payments p where owner_id=p_owner and guest=p_guest
 and (p_code is null or (code=p_code and status in ('paid','refunded')))
$$;
revoke all on function private.payment_notice(),private.reset_payment_permission(),private.refund_projection() from public,anon,authenticated,service_role;
revoke all on function public.can_review_payments(), public.payment_reviewers(),public.set_payment_reviewer(uuid,boolean),
 public.manage_event_pass(uuid,text),public.review_enrollment(uuid,text,text),public.finance_list(jsonb,integer),
 public.finance_decide(text,int,text,bigint,text,text),public.payment_notifications(),public.read_payment_notification(uuid)
 from public,anon,authenticated,service_role;
grant execute on function public.can_review_payments(), public.payment_reviewers(),public.set_payment_reviewer(uuid,boolean),
 public.manage_event_pass(uuid,text),public.review_enrollment(uuid,text,text),public.finance_list(jsonb,integer),
 public.finance_decide(text,int,text,bigint,text,text),public.payment_notifications(),public.read_payment_notification(uuid)
 to authenticated;

create function public.payment_queue_count() returns integer language sql stable security definer set search_path='' as $$
 select case when public.can_review_payments() then (select count(*)::int from private.customer_payments where status='review') end
$$;
revoke all on function public.payment_queue_count() from public,anon,authenticated,service_role;
grant execute on function public.payment_queue_count() to authenticated;
