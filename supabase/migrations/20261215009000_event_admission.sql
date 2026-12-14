-- Admission never reverses a payment or releases a paid seat.
alter table public.event_passes add column voided_at timestamptz, add column voided_by uuid, add column void_reason text;
alter table public.orders add column checked_in_by uuid, add column voided_at timestamptz, add column voided_by uuid, add column void_reason text;

alter policy orders_update_staff on public.orders using (public.can_edit() and kind <> 'ticket') with check (public.can_edit() and kind <> 'ticket');
alter policy orders_insert_public on public.orders with check (status='pending' and checked_in_at is null and checked_in_by is null and voided_at is null and voided_by is null and void_reason is null);
revoke execute on function public.check_in_ticket(uuid,boolean) from public,anon,authenticated,service_role;

create function public.event_admission(p_event uuid,p_source text,p_id uuid,p_action text,p_reason text default null)
returns void language plpgsql security definer set search_path='' as $$
declare
 e public.events;
 t public.event_passes;
 o public.orders;
begin
 if public.is_staff() is not true or public.can_edit() is not true then raise exception 'forbidden'; end if;
 if p_action='void' then
   if public.is_owner() is not true or coalesce(p_reason,'') not in ('Holder request','Issued in error','Invalid ticket') then raise exception 'forbidden'; end if;
 elsif p_action is distinct from 'checkin' then raise exception 'invalid operation'; end if;

 if p_source='pass' then
   select * into t from public.event_passes where id=p_id and event_id=p_event for update;
   if not found or t.demo or t.state<>'issued' or t.voided_at is not null or t.checked_at is not null then raise exception 'unavailable'; end if;
 elsif p_source='order' then
   select * into o from public.orders where id=p_id and event_id=p_event and kind='ticket' for update;
   if not found or o.status<>'paid' or o.checked_in_at is not null or o.voided_at is not null then raise exception 'unavailable';end if;
 else raise exception 'invalid source'; end if;
 select * into e from public.events where id=p_event for share;
 if not found or e.ticket_demo or e.cancelled or e.deleted_at is not null or e.published_at is null or e.published_at>now()
    or e.starts_at is null or now()>=coalesce(e.ends_at,date_trunc('day',e.starts_at at time zone 'Africa/Freetown') at time zone 'Africa/Freetown'+interval '1 day')
 then raise exception 'closed'; end if;
 if p_source='pass' then
   if p_action='checkin' then perform public.apply_event_pass(p_id,'checkin');
   else update public.event_passes set voided_at=now(),voided_by=auth.uid(),void_reason=p_reason where id=p_id; end if;
 elsif p_action='checkin' then
   update public.orders set checked_in_at=now(),checked_in_by=auth.uid() where id=p_id;
 else update public.orders set voided_at=now(),voided_by=auth.uid(),void_reason=p_reason where id=p_id; end if;
end $$;

-- Previous QR links and older clients use the same guard.
create or replace function public.manage_event_pass(p_pass uuid,p_action text) returns void language plpgsql security definer set search_path='' as $$
begin
 if p_action is distinct from 'checkin' then raise exception 'Open Payments for financial decisions';end if;
 perform public.event_admission((select event_id from public.event_passes where id=p_pass),'pass',p_pass,'checkin');
end $$;

create function public.event_roster(p_event uuid) returns jsonb language plpgsql stable security definer set search_path='' as $$
begin
 if public.is_staff() is not true then raise exception 'forbidden';end if;
 return (select coalesce(jsonb_agg(to_jsonb(r) order by r.created desc,r.id),'[]') from (
 select p.id,'pass' as source,case when p.guest_id is null then 'Member' else 'Guest' end as buyer,
 coalesce(nullif(p.holder,''),m.full_name) as name,p.email,null::text as phone,null::text as company,p.tier_name as tier,1 as quantity,p.price_sle as amount,'SLE' as currency,
 null::text as code,p.state as state,p.demo,p.checked_at as checked,c.email as operator,p.voided_at as voided,p.void_reason as reason,v.email as invalidator,p.created_at as created,p.issued_at is not null as issued,p.payment_method as method
 from public.event_passes p left join public.profiles m on m.id=p.member_id left join public.console_profiles c on c.id=p.checked_by left join public.console_profiles v on v.id=p.voided_by where p.event_id=p_event
 union all
 select o.id,'order','Legacy',o.attendee_name,o.email,o.phone,o.attendee_company,coalesce(t.name,o.tier_label,'Removed ticket'),o.quantity,o.amount_kes,o.currency,
 o.ticket_code,o.status,false,o.checked_in_at,c.email,o.voided_at,o.void_reason,v.email,o.created_at,o.status='paid',o.provider
 from public.orders o left join public.ticket_types t on t.id=o.ticket_type_id left join public.console_profiles c on c.id=o.checked_in_by left join public.console_profiles v on v.id=o.voided_by where o.event_id=p_event and o.kind='ticket'
 ) r);
end $$;
revoke all on function public.event_admission(uuid,text,uuid,text,text),public.event_roster(uuid) from public,anon;
grant execute on function public.event_admission(uuid,text,uuid,text,text),public.event_roster(uuid) to authenticated;

create or replace function public.guest_history(token text) returns jsonb
language sql security definer set search_path='' as $$
 select jsonb_build_object('email',g.email,
 'tickets',coalesce((select jsonb_agg(jsonb_build_object('id',p.id,'preview',p.demo,'slug',case when e.published_at<=now() and e.deleted_at is null then e.slug end,'tierId',p.tier_id,'holder',p.holder,'state',p.state,'title',p.event_title,
 'tier',p.tier_name,'price',p.price_sle,'starts',p.event_start,'ends',p.event_end,'venue',p.event_venue,
 'checked',p.checked_at,'voided',p.voided_at is not null,'issued',p.issued_at,'cancelled',p.event_cancelled,'listed',e.deleted_at is null and e.published_at is not null and e.published_at<=now())
 order by p.created_at desc) from public.event_passes p join public.events e on e.id=p.event_id where p.guest_id=g.id),'[]'),
 'samples',coalesce((select jsonb_agg(to_jsonb(s)-'guest_id' order by issued desc) from private.guest_samples s where s.guest_id=g.id),'[]'),
 'votes',coalesce((select jsonb_agg(jsonb_build_object('round',v.round_id,'pick',v.contestant_id,'method',v.method,'status',v.status,
 'created',v.created_at,'title',r.title,'artist',case when c.consent and c.published then c.stage_name else 'Withdrawn contestant' end) order by v.created_at desc)
 from public.votes v join public.voting_rounds r on r.id=v.round_id join public.contestants c on c.id=v.contestant_id
 where v.voter_id=g.id),'[]')) from private.guest_session(token) g where g.id is not null
$$;
