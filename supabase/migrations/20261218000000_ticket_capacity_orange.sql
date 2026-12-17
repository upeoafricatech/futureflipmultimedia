-- A JSON null limit means unlimited free entry. Missing limits are invalid.
create function private.validate_ticket_limits() returns trigger language plpgsql
set search_path='' as $$
declare t jsonb;
begin
  for t in select value from jsonb_array_elements(new.ticket_tiers) loop
    if jsonb_typeof(t->'price') is distinct from 'number' or (t->>'price')::numeric < 0
       or not (t ? 'limit') then raise exception 'Specify a price and ticket limit'; end if;
    if t->'limit'='null'::jsonb and (t->>'price')::numeric=0 then continue; end if;
    if jsonb_typeof(t->'limit') is distinct from 'number' or (t->>'limit') !~ '^[1-9][0-9]{0,6}$'
       or (t->>'limit')::int>1000000 then raise exception 'Invalid ticket quantity'; end if;
    if (select count(*) from public.event_passes where event_id=new.id and tier_id=(t->>'id')::uuid and state<>'rejected') > (t->>'limit')::int
       then raise exception 'Ticket quantity is below existing reservations'; end if;
  end loop;
  return new;
end $$;
revoke all on function private.validate_ticket_limits() from public,anon,authenticated;
create trigger validate_ticket_limits before insert or update of ticket_tiers on public.events
for each row execute function private.validate_ticket_limits();

update public.billing_methods set enabled=false where id='paypal';
insert into public.billing_methods(id) values('orange_live'),('orange_sandbox') on conflict do nothing;

alter table public.events drop constraint events_ticket_methods_check,
 add constraint events_ticket_methods_check check(ticket_methods <@ array['Orange Money','Afrimoney','Cash','Monime','Orange Web']::text[]);
alter table public.event_passes drop constraint event_passes_payment_method_check, drop constraint checkout_consistency,
 add constraint event_passes_payment_method_check check(payment_method in ('Orange Money','Afrimoney','Cash','Monime','Orange Web')),
 add constraint checkout_consistency check(coalesce(payment_method in ('Monime','Orange Web'),false)=(checkout_mode is not null)
 and (state<>'pending' or checkout_mode is not null) and (checkout_mode is null or (state<>'review' and demo=(checkout_mode='sandbox'))));
alter table public.votes drop constraint votes_method_check,
 add constraint votes_method_check check(method in ('Orange Money','Afrimoney','Cash','Monime','Orange Web'));
alter table public.enrollments drop constraint enrollments_method_check,
 add constraint enrollments_method_check check(method in ('Orange Money','Afrimoney','Cash','Monime','Orange Web'));

alter table private.hosted_checkouts add column provider text not null default 'Monime' check(provider in ('Monime','Orange Web'));
create table private.orange_sessions(
  id uuid primary key references private.hosted_checkouts(id),
  ciphertext text,
  claimed_at timestamptz not null default now()
);
alter table private.orange_sessions enable row level security;
create policy internal_only on private.orange_sessions for all using(false) with check(false);
revoke all on private.orange_sessions from public,anon,authenticated,service_role;

-- Reserve once before sending the provider request. Only return encrypted data through this service RPC.
create function public.orange_session(p_id uuid,p_action text,p_cipher text default null)
returns jsonb language plpgsql security definer set search_path='' as $$
declare h private.hosted_checkouts; secret text; claimed boolean:=false;
begin
 select * into strict h from private.hosted_checkouts where id=p_id and provider='Orange Web' for update;
 if p_action='claim' and h.state='pending' then
   insert into private.orange_sessions(id) values(p_id) on conflict do nothing;
   claimed:=found;
 elsif p_action='bind' and h.state='pending' and length(p_cipher) between 30 and 16384 then
   update private.orange_sessions set ciphertext=p_cipher where id=p_id and ciphertext is null;
   if not found then raise exception 'Already bound'; end if;
   perform public.resolve_hosted(p_id,h.mode,'om-'||p_id,h.minor,'pending');
 elsif p_action<>'read' then raise exception 'Invalid operation';end if;
 select ciphertext into secret from private.orange_sessions where id=p_id;
 return jsonb_build_object('claimed',claimed,'cipher',secret,'mode',h.mode,'minor',h.minor,'state',h.state);
end $$;
revoke all on function public.orange_session(uuid,text,text) from public,anon,authenticated;
grant execute on function public.orange_session(uuid,text,text) to service_role;

-- Hosted methods share the same fulfilment and ownership checks.
create or replace function private.hosted_status() returns trigger language plpgsql set search_path='' as $$
begin
 if new.method in ('Monime','Orange Web') and new.kind in ('vote','class') then
  if new.status='review' or (new.kind='vote' and exists(select from public.votes where id=new.source_id and status='unfulfilled')) then new.status:='pending';
  elsif new.status='rejected' then new.status:='cancelled';end if;
 end if;
 return new;
end $$;

create or replace function private.reserve_ticket(p_member uuid,p_event uuid,p_tier uuid,p_price numeric,p_mode text,p_token text,p_holder text,p_provider text)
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
 if cost<=0 or not public.hosted_enabled(p_mode) or not exists (
  select 1 from public.billing_methods where id=(case p_provider when 'Monime' then 'monime_' when 'Orange Web' then 'orange_' end)||p_mode and enabled) or p_mode not in ('sandbox','live') then raise exception 'method';end if;
 select id into code from public.event_passes where (member_id=p_member or guest_id=g.id) and event_id=p_event and tier_id=p_tier and state<>'rejected';
 if found then return code;end if;
 if (select count(*) from public.event_passes where event_id=p_event and tier_id=p_tier and state<>'rejected') >= (tier->>'limit')::int then raise exception 'sold_out';end if;

 insert into public.event_passes(event_id,member_id,guest_id,holder,email,tier_id,tier_name,price_sle,payment_method,state,demo,checkout_mode)
 values(p_event,p_member,g.id,p_holder,buyer,p_tier,tier->>'name',cost,p_provider,'pending',p_mode='sandbox',p_mode) returning id into code;
 return code;
end $$;

revoke all on function private.reserve_ticket(uuid,uuid,uuid,numeric,text,text,text,text) from public,anon,authenticated,service_role;

create or replace function public.begin_hosted(p_member uuid,p_token text,p_mode text,p_order jsonb)
returns jsonb language plpgsql security definer set search_path='' as $$
declare
 provider_name text:=coalesce(p_order->>'provider','Monime');
 uid uuid:=private.checkout_owner(p_member,p_token);
 k text:=p_order->>'kind'; dest uuid:=(p_order->>'target')::uuid; pick uuid:=(p_order->>'pick')::uuid;
 attempt uuid:=gen_random_uuid(); src uuid; price bigint; label text; ref text;
 h private.hosted_checkouts; t public.event_passes; r public.voting_rounds; e public.enrollments;
begin
 if provider_name not in ('Orange Web','Monime') or (provider_name='Orange Web' and not exists(
  select 1 from public.billing_methods where id='orange_'||p_mode and enabled)) then raise exception 'method';end if;
 if not public.hosted_enabled(p_mode) then raise exception 'mode';end if;
 perform pg_advisory_xact_lock(hashtextextended(uid::text,1));
 ref:=(case when p_mode='sandbox' then 'TEST-' when provider_name='Orange Web' then 'OM-' else 'MON-' end)||attempt;
 if k='ticket' then
  src:=private.reserve_ticket(p_member,dest,(p_order->>'tier')::uuid,(p_order->>'price')::numeric,p_mode,p_token,p_order->>'holder',provider_name);
  select * into strict t from public.event_passes where id=src for update;
  if t.checkout_mode is distinct from p_mode or t.state<>'pending' then raise exception 'existing';end if;
  attempt:=src; price:=(t.price_sle*100)::bigint; label:=t.event_title||' · '||t.tier_name;
 elsif k='vote' then
  select * into r from public.voting_rounds where id=dest and currency='SLE' and fee>0 and published
    and not show_results and revision=(p_order->>'revision')::int and now()>=opens_at and now()<closes_at for share;
  if not found then raise exception 'round';end if;
  select id into src from public.votes where round_id=dest and voter_id=uid and contestant_id=pick and status='pending' and method=provider_name for update;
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
  if h.provider<>provider_name or h.owner_id<>uid or h.guest<>(p_token is not null) or h.mode<>p_mode or h.minor<>price then raise exception 'changed';end if;
  return to_jsonb(h);
 end if;
 if k='vote' then
  if p_token is not null then src:=public.guest_vote(p_token,dest,pick,r.revision,provider_name,ref)::uuid;
  else
   perform public.verified_member_form(uid,'cast_vote',jsonb_build_object('p_round',dest,'p_contestant',pick,'p_revision',r.revision,'p_method',provider_name,'p_reference',ref));
   select id into strict src from public.votes where round_id=dest and voter_id=uid and reference=ref;
  end if;
 elsif k='class' then
  perform public.verified_member_form(uid,'submit_class_payment',jsonb_build_object('p_id',src,'p_method',provider_name,'p_reference',ref));
 end if;
 insert into private.hosted_checkouts(id,kind,source_id,destination,owner_id,guest,mode,minor,title,session_id,provider)
 values(attempt,k,src,dest,uid,p_token is not null,p_mode,price,label,t.checkout_session,provider_name) returning * into h;
 return to_jsonb(h);
end $$;

create or replace function public.resolve_hosted(p_id uuid,p_mode text,p_session text,p_minor bigint,p_status text,p_event text default null)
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
 if (h.provider='Orange Web') is distinct from (p_session='om-'||p_id::text) then raise exception 'mismatch';end if;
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
   where id=h.source_id and voter_id=h.owner_id and status='pending' and method=h.provider and right(reference,36)=h.id::text;
  if not found then raise exception 'ballot';end if;
 else
  select * into strict e from public.enrollments where id=h.source_id and member_id=h.owner_id for update;
  if paid and (e.amount*100<>h.minor or e.currency<>'SLE' or not private.is_active_member(e.member_id)
    or not exists(select from public.masterclasses where id=e.class_id and status in ('open','closed') for share)) then outcome:='exception';end if;
  if outcome<>'exception' then
  update public.enrollments set status=case when outcome='completed' then 'confirmed' else 'rejected' end,reviewed_at=now()
   where id=e.id and status='submitted' and method=h.provider and right(reference,36)=h.id::text;
  if not found then raise exception 'place';end if;end if;
 end if;
 update private.hosted_checkouts set state=outcome,event_id=p_event,resolved_at=clock_timestamp() where id=p_id;
 if paid then
  if h.guest then select email into buyer from private.guests where id=h.owner_id;
  else select email into buyer from auth.users where id=h.owner_id;end if;
 end if;
 return jsonb_build_object('state',outcome,'email',buyer,'guest',h.guest,'kind',h.kind,'title',h.title,'id',p_id);
end $$;

create or replace function public.payment_operations(p_codes text[]) returns jsonb language plpgsql stable security definer set search_path='' as $$
begin
 if not public.is_owner() or cardinality(p_codes)>25 then raise exception 'Owner required';end if;
 return (select coalesce(jsonb_object_agg(p.code,jsonb_build_object(
 'attempt',h.id,'session',h.session_id,'mode',h.mode,'state',h.state,'resolved',h.resolved_at,
 'history',coalesce((select jsonb_agg(to_jsonb(x) order by x.created_at desc) from
 (select a.created_at,a.category,a.actor_email,a.result from private.gateway_activity a
 where a.code=p.code or a.session_id=h.session_id order by a.created_at desc limit 8) x),'[]')
 )),'{}') from private.customer_payments p left join lateral
 (select * from private.hosted_checkouts where source_id=p.source_id and kind=p.kind order by created_at desc limit 1) h on p.method in ('Monime','Orange Web')
 where p.code=any(p_codes));
end $$;

create or replace view private.finance_rows as
 select p.*,jsonb_array_length(p.history) revision,
 case when p.guest then g.email else a.email end as email,
 coalesce(nullif(t.holder,''),nullif(e.member_name,''),nullif(m.full_name,'')) customer,
 coalesce(t.event_id,p.destination) as parent,
 (p.reference is not null and exists(select from private.customer_payments x where x.code<>p.code
 and x.status in ('review','paid','refunded') and lower(trim(x.reference))=lower(trim(p.reference)))) as duplicate,
 (exists(select from private.hosted_checkouts h where h.kind=p.kind and h.source_id=p.source_id and h.state='exception') or s.amount_minor is distinct from p.amount_minor or s.currency is distinct from p.currency) mismatch,
 case when exists(select from private.hosted_checkouts h where h.kind=p.kind and h.source_id=p.source_id and h.state='exception') then 'Payment received after availability changed. Contact the buyer and reconcile with the provider'
 when p.method in ('Monime','Orange Web') then 'Provider managed'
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
