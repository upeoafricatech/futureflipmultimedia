-- One attempt per provider session. Product rows remain authoritative for fulfilment.
create table private.hosted_checkouts (
 id uuid primary key, kind text not null check(kind in ('ticket','vote','class')),
 source_id uuid not null, destination uuid not null, owner_id uuid not null, guest boolean not null,
 mode text not null check(mode in ('sandbox','live')), minor bigint not null check(minor>0),
 title text not null, session_id text unique, event_id text unique,
 state text not null default 'pending' check(state in ('pending','completed','cancelled','expired','exception')),
 created_at timestamptz not null default now(), resolved_at timestamptz
);
create unique index one_active_checkout on private.hosted_checkouts(kind,source_id) where state in ('pending','exception','completed');
create index checkout_owner on private.hosted_checkouts(owner_id,guest,created_at desc);
alter table private.hosted_checkouts enable row level security;
create policy internal_only on private.hosted_checkouts for all using(false) with check(false);
revoke all on private.hosted_checkouts from public,anon,authenticated,service_role;

-- Sandbox fulfilment is opt-in on isolated databases only. Never set this on production.
create function public.hosted_enabled(p_mode text) returns boolean language sql stable set search_path='' as $$
 select coalesce(p_mode=case when current_setting('futureflip.isolated_sandbox',true)='on' then 'sandbox' else 'live' end,false)
$$;
alter table public.votes drop constraint votes_status_check,
 add constraint votes_status_check check(status in ('pending','counted','refunded','rejected','unfulfilled')),
 drop constraint votes_method_check,
 add constraint votes_method_check check(method in ('Orange Money','Afrimoney','Cash','Monime'));
alter table public.enrollments drop constraint enrollments_method_check,
 add constraint enrollments_method_check check(method in ('Orange Money','Afrimoney','Cash','Monime'));

-- Provider references never enter the manual approval queue.
create function private.hosted_status() returns trigger language plpgsql set search_path='' as $$
begin
 if new.method='Monime' and new.kind in ('vote','class') then
  if new.status='review' or (new.kind='vote' and exists(select from public.votes where id=new.source_id and status='unfulfilled')) then new.status:='pending';
  elsif new.status='rejected' then new.status:='cancelled';end if;
 end if;
 return new;
end $$;
create trigger hosted_status before insert or update on private.customer_payments for each row execute function private.hosted_status();
revoke all on function private.hosted_status() from public,anon,authenticated,service_role;

-- Share the existing reservation checks between members and verified guests.
create function private.reserve_ticket(p_member uuid,p_event uuid,p_tier uuid,p_price numeric,p_mode text,p_token text,p_holder text)
returns uuid language plpgsql security definer set search_path='' as $$
declare e public.events; tier jsonb; buyer text; cost numeric; code uuid; g private.guests;
begin
 if p_token is not null then
  g:=private.guest_session(p_token);
  if g.id is null or p_member is not null or nullif(trim(p_holder),'') is null or length(p_holder)>80 then raise exception 'account';end if;
  buyer:=g.email;
 else
 select u.email into buyer from auth.users u
 where u.id=p_member and private.is_active_member(u.id);
 end if;
 if buyer is null then raise exception 'account';end if;
 select * into e from public.events where id=p_event for update;
 if not found or e.deleted_at is not null or e.cancelled or e.published_at is null or e.published_at>now()
 or coalesce(e.registration_closes_at,e.ends_at,e.starts_at)<=now() then raise exception 'closed';end if;
 if e.ticket_demo then raise exception 'preview_only';end if;
 select t into tier from jsonb_array_elements(e.ticket_tiers) t where t->>'id'=p_tier::text;
 if tier is null or (tier->>'opens')::timestamptz>now() or (tier->>'closes')::timestamptz<=now() then raise exception 'closed';end if;
 cost:=(tier->>'price')::numeric;
 if cost is null or cost<0 or cost<>round(cost,2) or cost is distinct from p_price then raise exception 'changed';end if;
 if cost<=0 or not coalesce('Monime'=any(e.ticket_methods),false) or p_mode not in ('sandbox','live') then raise exception 'method';end if;
 select id into code from public.event_passes where (member_id=p_member or guest_id=g.id) and event_id=p_event and tier_id=p_tier and state<>'rejected';
 if found then return code;end if;
 if (select count(*) from public.event_passes where event_id=p_event and tier_id=p_tier and state<>'rejected') >= (tier->>'limit')::int then raise exception 'sold_out';end if;

 insert into public.event_passes(event_id,member_id,guest_id,holder,email,tier_id,tier_name,price_sle,payment_method,state,demo,checkout_mode)
 values(p_event,p_member,g.id,p_holder,buyer,p_tier,tier->>'name',cost,'Monime','pending',p_mode='sandbox',p_mode) returning id into code;
 return code;
end $$;
revoke all on function private.reserve_ticket(uuid,uuid,uuid,numeric,text,text,text) from public,anon,authenticated,service_role;
create or replace function public.reserve_checkout(p_member uuid,p_event uuid,p_tier uuid,p_price numeric,p_mode text)
returns uuid language sql security definer set search_path='' as $$
 select private.reserve_ticket(p_member,p_event,p_tier,p_price,p_mode,null,null)
$$;

create function private.checkout_owner(p_member uuid,p_token text) returns uuid language plpgsql stable set search_path='' as $$
declare uid uuid;
begin
 if p_member is not null and p_token is null and private.is_active_member(p_member) then uid:=p_member;
 elsif p_member is null and p_token is not null then uid:=(private.guest_session(p_token)).id; end if;
 if uid is null then raise exception 'account';end if;
 return uid;
end $$;
revoke all on function private.checkout_owner(uuid,text) from public,anon,authenticated,service_role;

create function public.hosted_history(p_member uuid,p_token text,p_id uuid)
returns jsonb language sql stable security definer set search_path='' as $$
 select coalesce(jsonb_agg(to_jsonb(h) order by h.created_at desc),'[]')
 from private.hosted_checkouts h where h.owner_id=private.checkout_owner(p_member,p_token)
 and h.guest=(p_token is not null) and (h.id=p_id or (p_id is null and h.state in ('pending','exception')))
$$;

create function public.begin_hosted(p_member uuid,p_token text,p_mode text,p_order jsonb)
returns jsonb language plpgsql security definer set search_path='' as $$
declare
 uid uuid:=private.checkout_owner(p_member,p_token);
 k text:=p_order->>'kind'; dest uuid:=(p_order->>'target')::uuid; pick uuid:=(p_order->>'pick')::uuid;
 attempt uuid:=gen_random_uuid(); src uuid; price bigint; label text; ref text;
 h private.hosted_checkouts; t public.event_passes; r public.voting_rounds; e public.enrollments;
begin
 if not public.hosted_enabled(p_mode) then raise exception 'mode';end if;
 perform pg_advisory_xact_lock(hashtextextended(uid::text,1));
 ref:=(case when p_mode='sandbox' then 'TEST-' else 'MON-' end)||attempt;
 if k='ticket' then
  src:=private.reserve_ticket(p_member,dest,(p_order->>'tier')::uuid,(p_order->>'price')::numeric,p_mode,p_token,p_order->>'holder');
  select * into strict t from public.event_passes where id=src for update;
  if t.checkout_mode is distinct from p_mode or t.state<>'pending' then raise exception 'existing';end if;
  attempt:=src; price:=(t.price_sle*100)::bigint; label:=t.event_title||' · '||t.tier_name;
 elsif k='vote' then
  select * into r from public.voting_rounds where id=dest and currency='SLE' and fee>0 and published
    and not show_results and revision=(p_order->>'revision')::int and now()>=opens_at and now()<closes_at for share;
  if not found then raise exception 'round';end if;
  select id into src from public.votes where round_id=dest and voter_id=uid and contestant_id=pick and status='pending' and method='Monime' for update;
  price:=(r.fee*100)::bigint;label:=r.title;
 elsif k='class' and p_member is not null then
  select * into e from public.enrollments where id=dest and member_id=uid and amount>0 and currency='SLE' for update;
  if not found then raise exception 'place';end if;
  src:=e.id;dest:=e.class_id;price:=(e.amount*100)::bigint;
  select title into strict label from public.masterclasses where id=dest and status in ('open','closed') for share;
 else raise exception 'product';end if;
 if price is distinct from (p_order->>'minor')::bigint then raise exception 'changed';end if;
 select * into h from private.hosted_checkouts where kind=k and source_id=src and state in ('pending','completed','exception') for update;
 if found then
  if h.owner_id<>uid or h.guest<>(p_token is not null) or h.mode<>p_mode or h.minor<>price then raise exception 'changed';end if;
  return to_jsonb(h);
 end if;
 if k='vote' then
  if p_token is not null then src:=public.guest_vote(p_token,dest,pick,r.revision,'Monime',ref)::uuid;
  else
   perform public.verified_member_form(uid,'cast_vote',jsonb_build_object('p_round',dest,'p_contestant',pick,'p_revision',r.revision,'p_method','Monime','p_reference',ref));
   select id into strict src from public.votes where round_id=dest and voter_id=uid and reference=ref;
  end if;
 elsif k='class' then
  perform public.verified_member_form(uid,'submit_class_payment',jsonb_build_object('p_id',src,'p_method','Monime','p_reference',ref));
 end if;
 insert into private.hosted_checkouts(id,kind,source_id,destination,owner_id,guest,mode,minor,title,session_id)
 values(attempt,k,src,dest,uid,p_token is not null,p_mode,price,label,t.checkout_session) returning * into h;
 return to_jsonb(h);
end $$;

-- A verified provider read can complete only its own previously bound session.
create function public.resolve_hosted(p_id uuid,p_mode text,p_session text,p_minor bigint,p_status text,p_event text default null)
returns jsonb language plpgsql security definer set search_path='' as $$
declare h private.hosted_checkouts; buyer text; paid boolean:=p_status='completed'; outcome text:=p_status;
 r public.voting_rounds; e public.enrollments; legacy text;
begin
 select * into h from private.hosted_checkouts where id=p_id for update;
 if not found then
  -- Previously issued redirects still settle against their existing ticket binding.
  if not exists(select from public.event_passes where id=p_id and checkout_session=p_session and checkout_mode=p_mode) then raise exception 'unknown';end if;
  legacy:=public.settle_checkout(p_id,p_mode,p_session,p_minor,p_status,p_event);
  return jsonb_build_object('state',legacy);
 end if;
 if h.mode is distinct from p_mode or not public.hosted_enabled(h.mode) or h.minor is distinct from p_minor
 or nullif(p_session,'') is null or (h.session_id is not null and h.session_id<>p_session)
 or (h.session_id is null and p_status is distinct from 'pending')
 or p_status is null or p_status not in ('pending','completed','cancelled','expired') then raise exception 'mismatch';end if;
 if h.state<>'pending' then return jsonb_build_object('state',h.state);end if;
 if p_status='pending' then
  if h.session_id is null then
   update private.hosted_checkouts set session_id=p_session where id=p_id;
   if h.kind='ticket' then perform public.settle_checkout(p_id,p_mode,p_session,p_minor,p_status);end if;
  end if;
  return jsonb_build_object('state','pending');
 end if;
 if h.kind='ticket' then
  begin
   perform public.settle_checkout(p_id,p_mode,p_session,p_minor,p_status,p_event);
  exception when raise_exception then
   if sqlerrm<>'event_changed' then raise;end if;
   outcome:='exception';
  end;
 elsif h.kind='vote' then
  select * into strict r from public.voting_rounds where id=h.destination for update;
  if paid and (r.show_results or not r.published or clock_timestamp()>=r.closes_at or r.fee*100<>h.minor or r.currency<>'SLE'
    or not exists(select from public.votes v join public.contestants c on c.id=v.contestant_id where v.id=h.source_id and c.consent and c.published)) then
   outcome:='exception';
  end if;
  -- Late funds need reconciliation, but cannot add to the tally or block publication.
  update public.votes set status=case when outcome='exception' then 'unfulfilled' when outcome='completed' then 'counted' else 'rejected' end, reviewed_at=now()
   where id=h.source_id and voter_id=h.owner_id and status='pending' and method='Monime' and right(reference,36)=h.id::text;
  if not found then raise exception 'ballot';end if;
 else
  select * into strict e from public.enrollments where id=h.source_id and member_id=h.owner_id for update;
  if paid and (e.amount*100<>h.minor or e.currency<>'SLE' or not private.is_active_member(e.member_id)
    or not exists(select from public.masterclasses where id=e.class_id and status in ('open','closed') for share)) then outcome:='exception';end if;
  if outcome<>'exception' then
  update public.enrollments set status=case when outcome='completed' then 'confirmed' else 'rejected' end,reviewed_at=now()
   where id=e.id and status='submitted' and method='Monime' and right(reference,36)=h.id::text;
  if not found then raise exception 'place';end if;end if;
 end if;
 update private.hosted_checkouts set state=outcome,event_id=p_event,resolved_at=clock_timestamp() where id=p_id;
 if paid then
  if h.guest then select email into buyer from private.guests where id=h.owner_id;
  else select email into buyer from auth.users where id=h.owner_id;end if;
 end if;
 return jsonb_build_object('state',outcome,'email',buyer,'guest',h.guest,'kind',h.kind,'title',h.title,'id',p_id);
end $$;
revoke all on function public.hosted_enabled(text),public.hosted_history(uuid,text,uuid),public.begin_hosted(uuid,text,text,jsonb),
 public.resolve_hosted(uuid,text,text,bigint,text,text) from public,anon,authenticated;
grant execute on function public.hosted_enabled(text),public.hosted_history(uuid,text,uuid),public.begin_hosted(uuid,text,text,jsonb),
 public.resolve_hosted(uuid,text,text,bigint,text,text) to service_role;

create function public.hosted_pending(p_mode text) returns boolean language sql stable security definer set search_path='' as $$
 select exists(select from private.hosted_checkouts where mode=p_mode and state='pending')
$$;
revoke all on function public.hosted_pending(text) from public,anon,authenticated;
grant execute on function public.hosted_pending(text) to service_role;

create or replace function public.guest_history(token text) returns jsonb
language sql security definer set search_path='' as $$
 select jsonb_build_object('email',g.email,
 'tickets',coalesce((select jsonb_agg(jsonb_build_object('id',p.id,'preview',p.demo,'slug',case when e.published_at<=now() and e.deleted_at is null then e.slug end,'tierId',p.tier_id,'holder',p.holder,'state',p.state,'title',p.event_title,
 'tier',p.tier_name,'price',p.price_sle,'starts',p.event_start,'ends',p.event_end,'venue',p.event_venue,
 'issued',p.issued_at,'cancelled',p.event_cancelled,'listed',e.deleted_at is null and e.published_at is not null and e.published_at<=now())
 order by p.created_at desc) from public.event_passes p join public.events e on e.id=p.event_id where p.guest_id=g.id),'[]'),
 'samples',coalesce((select jsonb_agg(to_jsonb(s)-'guest_id' order by issued desc) from private.guest_samples s where s.guest_id=g.id),'[]'),
 'votes',coalesce((select jsonb_agg(jsonb_build_object('round',v.round_id,'pick',v.contestant_id,'method',v.method,'status',v.status,
 'created',v.created_at,'title',r.title,'artist',case when c.consent and c.published then c.stage_name else 'Withdrawn contestant' end) order by v.created_at desc)
 from public.votes v join public.voting_rounds r on r.id=v.round_id join public.contestants c on c.id=v.contestant_id
 where v.voter_id=g.id),'[]')) from private.guest_session(token) g where g.id is not null
$$;



create or replace view private.finance_rows as
 select p.*,jsonb_array_length(p.history) revision,
 case when p.guest then g.email else a.email end as email,
 coalesce(nullif(t.holder,''),nullif(e.member_name,''),nullif(m.full_name,'')) customer,
 coalesce(t.event_id,p.destination) as parent,
 (p.reference is not null and exists(select from private.customer_payments x where x.code<>p.code
 and x.status in ('review','paid','refunded') and lower(trim(x.reference))=lower(trim(p.reference)))) as duplicate,
 (exists(select from private.hosted_checkouts h where h.kind=p.kind and h.source_id=p.source_id and h.state='exception') or s.amount_minor is distinct from p.amount_minor or s.currency is distinct from p.currency) mismatch,
 case when exists(select from private.hosted_checkouts h where h.kind=p.kind and h.source_id=p.source_id and h.state='exception') then 'Payment received after availability changed. Contact the buyer and reconcile with Monime'
 when p.method='Monime' then 'Provider managed'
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

-- A provider response can be lost before the browser receives a redirect.
-- Only an unbound order may be abandoned. A concurrent bind must win the same lock.
create function public.abandon_hosted(p_member uuid,p_token text,p_id uuid)
returns void language plpgsql security definer set search_path='' as $$
declare h private.hosted_checkouts;
begin
 select * into strict h from private.hosted_checkouts where id=p_id and owner_id=private.checkout_owner(p_member,p_token)
  and guest=(p_token is not null) and state='pending' and session_id is null for update;
 if h.kind='ticket' then
  update public.event_passes set state='rejected' where id=h.source_id and state='pending' and checkout_session is null;
 elsif h.kind='vote' then
  update public.votes set status='rejected' where id=h.source_id and status='pending' and right(reference,36)=p_id::text;
 else
  update public.enrollments set status='rejected' where id=h.source_id and status='submitted' and right(reference,36)=p_id::text;
 end if;
 if not found then raise exception 'Order changed';end if;
 update private.hosted_checkouts set state='cancelled',resolved_at=now() where id=p_id;
end $$;
revoke all on function public.abandon_hosted(uuid,text,uuid) from public,anon,authenticated;
grant execute on function public.abandon_hosted(uuid,text,uuid) to service_role;
