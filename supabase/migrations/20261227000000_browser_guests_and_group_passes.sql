-- Browser access is a bearer session. The reserved .invalid identifier is never
-- deliverable or eligible for email recovery. Only the server receives RPC access.
alter table private.guest_access add column browser_bucket text;
create index guest_browser_rate on private.guest_access(browser_bucket,created_at)
 where browser_bucket is not null;

CREATE OR REPLACE FUNCTION public.guest_access(p_action text, p jsonb)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare a private.guest_access; address text:=lower(trim(p->>'email'));
begin
 if p_action='browser' then
  if coalesce(p->>'session','') !~ '^[a-f0-9]{64}$' or coalesce(p->>'bucket','') !~ '^[a-f0-9]{64}$' then return null; end if;
  perform pg_advisory_xact_lock(hashtextextended(p->>'bucket',45));
  if (select count(*) from private.guest_access where browser_bucket=p->>'bucket'
      and created_at>now()-interval '10 minutes')>=30 then return null; end if;
  address:=gen_random_uuid()::text||'@guest.invalid';
  insert into private.guests(email) values(address);
  insert into private.guest_access(id,email,session_hash,browser_bucket,expires_at)
    values(gen_random_uuid(),address,p->>'session',p->>'bucket',now()+interval '365 days');
  return 'true';
 elsif p_action='request' then
  if address like '%@guest.invalid' then return null; end if;
  if address is null or length(address) not between 3 and 254 then return null; end if;
  perform pg_advisory_xact_lock(hashtextextended(address,43));
  delete from private.guest_access where expires_at<now()-interval '1 hour';
  if exists(select from private.guest_access where email=address and created_at>now()-interval '1 minute')
    or (select count(*) from private.guest_access where email=address and created_at>now()-interval '1 hour')>=5 then return null; end if;
  insert into private.guest_access(id,email,code_hash) values((p->>'id')::uuid,address,p->>'code');
  return 'true';
 elsif p_action='verify' then
  select * into a from private.guest_access where id=(p->>'id')::uuid and attempts<5
    and code_hash is not null and expires_at>now() for update;
  if not found then return null;end if;
  if a.code_hash is distinct from p->>'code' then
   update private.guest_access set attempts=attempts+1 where id=a.id;
   return null;
  end if;
  if exists(select from auth.users u left join public.profiles pr on pr.id=u.id
    where lower(u.email)=a.email and (private.is_staff_identity(u.id) or pr.suspended_at is not null or u.banned_until>now())) then
    update private.guest_access set code_hash=null where id=a.id;
    return 'false';
  end if;
  insert into private.guests(email) values(a.email) on conflict do nothing;
  update private.guest_access set code_hash=null,session_hash=p->>'session',expires_at=now()+interval '1 hour' where id=a.id;
  return 'true';
 elsif p_action='logout' then
  update private.guest_access set session_hash=null where session_hash=p->>'session';
  return 'true';
 end if;
 return null;
end $function$;

-- Free ballots remain unique. Each settled paid ballot keeps its own payment
-- and receipt. Only one pending or retryable ballot can exist at a time.
alter table public.votes drop constraint votes_round_id_voter_id_key;
create unique index one_open_or_free_ballot on public.votes(round_id,voter_id)
 where method is null or status in ('pending','rejected');

CREATE OR REPLACE FUNCTION public.guest_vote(token text, p_round uuid, p_contestant uuid, p_revision integer, p_method text, p_reference text)
 RETURNS text
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare r public.voting_rounds; uid uuid:=(private.guest_session(token)).id; result text; ballot uuid;
begin
 if uid is null then raise exception 'Reopen guest checkout to continue.';end if;
 perform pg_advisory_xact_lock(hashtextextended(uid::text,1));
 if (select count(*) from public.votes where voter_id=uid and created_at>now()-interval '1 minute')>=10 then raise exception 'Wait a minute before voting again.';end if;
 select * into r from public.voting_rounds where id=p_round and published and revision=p_revision for share;
 if not found or r.show_results or clock_timestamp()<r.opens_at or clock_timestamp()>=r.closes_at then raise exception 'Voting is unavailable or the round has changed. Refresh the page.'; end if;
 if not exists(select from public.round_contestants rc join public.contestants c on c.id=rc.contestant_id where rc.round_id=r.id and c.id=p_contestant and c.show_slug=r.show_slug and c.season_id=r.season_id and c.consent and c.published for share of c) then raise exception 'This contestant is unavailable.'; end if;
 if r.fee>0 then
  if p_method is null or p_reference is null or length(trim(p_reference)) not between 3 and 100 then raise exception 'Enter a valid payment reference.'; end if;
  result:='pending';
 else
  p_reference:=null;p_method:=null;result:='counted';
 end if;
 insert into public.votes(round_id,contestant_id,voter_id,status,method,reference)
 values(r.id,p_contestant,uid,result,p_method,trim(p_reference))
 on conflict(round_id,voter_id) where method is null or status in ('pending','rejected') do update set reference=excluded.reference,method=excluded.method,status='pending',created_at=clock_timestamp(),reviewed_by=null,reviewed_at=null
 where votes.status='rejected' and votes.contestant_id=excluded.contestant_id returning id into ballot;
 if not found then raise exception 'You have already voted in this round.';end if;
 if clock_timestamp()>=r.closes_at then raise exception 'Voting is closed.';end if;
 return ballot::text;
exception when unique_violation then raise exception 'Payment reference already in use.';
end $function$;

CREATE OR REPLACE FUNCTION public.cast_vote(p_round uuid, p_contestant uuid, p_revision integer, p_method text, p_reference text)
 RETURNS text
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare r public.voting_rounds; uid uuid:=auth.uid(); result text;
begin
 if public.is_staff() or not exists(select from auth.users u join public.profiles p on p.id=u.id where u.id=uid and u.email_confirmed_at is not null and p.suspended_at is null) then raise exception 'Sign in with a verified member account.';end if;
 perform pg_advisory_xact_lock(hashtextextended(uid::text,1));
 if (select count(*) from public.votes where voter_id=uid and created_at>now()-interval '1 minute')>=10 then raise exception 'Wait a minute before voting again.';end if;
 select * into r from public.voting_rounds where id=p_round and published and revision=p_revision for share;
 if not found or r.show_results or clock_timestamp()<r.opens_at or clock_timestamp()>=r.closes_at then raise exception 'Voting is unavailable or the round has changed. Refresh the page.'; end if;
 if not exists(select from public.round_contestants rc join public.contestants c on c.id=rc.contestant_id where rc.round_id=r.id and c.id=p_contestant and c.show_slug=r.show_slug and c.season_id=r.season_id and c.consent and c.published for share of c) then raise exception 'This contestant is unavailable.'; end if;
 if r.fee>0 then
  if p_method is null or p_reference is null or length(trim(p_reference)) not between 3 and 100 then raise exception 'Enter a valid payment reference.'; end if;
  result:='pending';
 else
  p_reference:=null;p_method:=null;result:='counted';
 end if;
 insert into public.votes(round_id,contestant_id,voter_id,status,method,reference)
 values(r.id,p_contestant,uid,result,p_method,trim(p_reference))
 on conflict(round_id,voter_id) where method is null or status in ('pending','rejected') do update set reference=excluded.reference,method=excluded.method,status='pending',created_at=clock_timestamp(),reviewed_by=null,reviewed_at=null
 where votes.status='rejected' and votes.contestant_id=excluded.contestant_id;
 if not found then raise exception 'You have already voted in this round.';end if;
 if clock_timestamp()>=r.closes_at then raise exception 'Voting is closed.';end if;
 return result;
exception when unique_violation then raise exception 'Payment reference already in use.';
end $function$;

-- A group enters together on one pass. Price and payment records store the
-- whole order amount. Each reservation path locks the event before summing seats.
alter table public.event_passes add column quantity integer not null default 1 check(quantity between 1 and 20);

CREATE OR REPLACE FUNCTION public.ticket_availability(p_event uuid)
 RETURNS TABLE(tier_id uuid, reserved bigint)
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO ''
AS $function$
 select t.tier_id,sum(t.quantity) from public.event_passes t join public.events e on e.id=t.event_id
 where e.id=p_event and e.published_at<=now() and e.deleted_at is null and t.state<>'rejected' group by t.tier_id;
$function$;

CREATE OR REPLACE FUNCTION private.validate_ticket_limits()
 RETURNS trigger
 LANGUAGE plpgsql
 SET search_path TO ''
AS $function$
declare t jsonb;
begin
  for t in select value from jsonb_array_elements(new.ticket_tiers) loop
    if jsonb_typeof(t->'price') is distinct from 'number' or (t->>'price')::numeric < 0
       or not (t ? 'limit') then raise exception 'Specify a price and ticket limit'; end if;
    if t->'limit'='null'::jsonb and (t->>'price')::numeric=0 then continue; end if;
    if jsonb_typeof(t->'limit') is distinct from 'number' or (t->>'limit') !~ '^[1-9][0-9]{0,6}$'
       or (t->>'limit')::int>1000000 then raise exception 'Invalid ticket quantity'; end if;
    if (select coalesce(sum(quantity),0) from public.event_passes where event_id=new.id and tier_id=(t->>'id')::uuid and state<>'rejected') > (t->>'limit')::int
       then raise exception 'Ticket quantity is below existing reservations'; end if;
  end loop;
  return new;
end $function$;

CREATE OR REPLACE FUNCTION public.guest_group_ticket(token text, p_holder text, p_demo boolean, p_event uuid, p_tier uuid, p_price numeric, p_reference text DEFAULT NULL::text, p_method text DEFAULT NULL::text, p_quantity integer DEFAULT 1)
 RETURNS uuid
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare
 g private.guests:=private.guest_session(token);
 e public.events; tier jsonb; buyer text; cost numeric; code uuid;
 ref text:=nullif(trim(p_reference),''); instant boolean;
begin
 buyer:=g.email;
 if nullif(trim(p_holder),'') is null or length(p_holder)>80 or buyer is null then raise exception 'account';end if;
 select * into e from public.events where id=p_event for update;
 if not found or e.deleted_at is not null or e.cancelled or e.published_at is null or e.published_at>now()
 or coalesce(e.registration_closes_at,e.ends_at,e.starts_at)<=now() then raise exception 'closed';end if;
 if e.ticket_demo is distinct from p_demo then raise exception 'preview_only';end if;
 select t into tier from jsonb_array_elements(e.ticket_tiers) t where t->>'id'=p_tier::text;
 if tier is null or (tier->>'opens')::timestamptz>now() or (tier->>'closes')::timestamptz<=now() then raise exception 'closed';end if;
 cost:=(tier->>'price')::numeric;
 if cost is null or cost<0 or cost<>round(cost,2) or cost is distinct from p_price then raise exception 'changed';end if;
 select id into code from public.event_passes where guest_id=g.id and event_id=p_event and tier_id=p_tier and state<>'rejected';
 if found then raise exception 'already_booked';end if;
 if p_quantity is null or p_quantity not between 1 and 20 then raise exception 'quantity';end if;
 if (select coalesce(sum(quantity),0) from public.event_passes where event_id=p_event and tier_id=p_tier and state<>'rejected') + p_quantity > (tier->>'limit')::int then raise exception 'sold_out';end if;
 if e.ticket_demo and p_quantity<>1 then raise exception 'quantity';end if;
 if e.ticket_demo then
  if cost>0 and (p_method is null or not coalesce(p_method=any(e.ticket_methods),false)) then raise exception 'method';end if;
  insert into private.guest_samples(guest_id,event_id,tier_id,holder,title,tier,price,starts,ends,venue)
  values(g.id,e.id,p_tier,p_holder,e.title,tier->>'name',cost,e.starts_at,e.ends_at,e.venue)
  on conflict(guest_id,event_id,tier_id) do nothing returning id into code;
  if code is null then raise exception 'already_booked';end if;
  return code;
 end if;
 if p_method in ('Monime','Orange Web') then raise exception 'method';end if;
 instant:=cost=0;
 if not instant and (p_method is null or not coalesce(public.offline_options() ? p_method,p_method=any(e.ticket_methods),false)) then raise exception 'method';end if;
 if not instant and (ref is null or length(ref) not between 4 and 90) then raise exception 'reference';end if;
 insert into public.event_passes(event_id,guest_id,holder,email,tier_id,tier_name,quantity,price_sle,payment_method,reference,state,demo,issued_at)
 values(p_event,g.id,p_holder,buyer,p_tier,(tier->>'name')||case when p_quantity>1 then ' · Admits '||p_quantity else '' end,p_quantity,cost*p_quantity,case when not instant then p_method end,case when not instant then ref end,case when instant then 'issued' else 'review' end,e.ticket_demo,case when instant then now() end)
 returning id into code;
 return code;
end $function$;

revoke all on function public.guest_group_ticket(text,text,boolean,uuid,uuid,numeric,text,text,integer) from public,anon,authenticated,service_role;

grant execute on function public.guest_group_ticket(text,text,boolean,uuid,uuid,numeric,text,text,integer) to service_role;

CREATE OR REPLACE FUNCTION public.guest_ticket(token text, p_holder text, p_demo boolean, p_event uuid, p_tier uuid, p_price numeric, p_reference text DEFAULT NULL::text, p_method text DEFAULT NULL::text)
 RETURNS uuid
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
begin
 return public.guest_group_ticket(token,p_holder,p_demo,p_event,p_tier,p_price,p_reference,p_method,1);
end $function$;

CREATE OR REPLACE FUNCTION private.book_group_pass(p_event uuid, p_tier uuid, p_price numeric, p_reference text DEFAULT NULL::text, p_method text DEFAULT NULL::text, p_quantity integer DEFAULT 1)
 RETURNS uuid
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare
 e public.events; tier jsonb; buyer text; cost numeric; code uuid;
 ref text:=nullif(trim(p_reference),''); instant boolean;
begin
 select u.email into buyer from auth.users u join public.profiles p on p.id=u.id
 where u.id=auth.uid() and u.email_confirmed_at is not null and p.suspended_at is null;
 if buyer is null then raise exception 'account';end if;
 select * into e from public.events where id=p_event for update;
 if not found or e.deleted_at is not null or e.cancelled or e.published_at is null or e.published_at>now()
 or coalesce(e.registration_closes_at,e.ends_at,e.starts_at)<=now() then raise exception 'closed';end if;
 if e.ticket_demo then raise exception 'preview_only';end if;
 select t into tier from jsonb_array_elements(e.ticket_tiers) t where t->>'id'=p_tier::text;
 if tier is null or (tier->>'opens')::timestamptz>now() or (tier->>'closes')::timestamptz<=now() then raise exception 'closed';end if;
 cost:=(tier->>'price')::numeric;
 if cost is null or cost<0 or cost<>round(cost,2) or cost is distinct from p_price then raise exception 'changed';end if;
 select id into code from public.event_passes where member_id=auth.uid() and event_id=p_event and tier_id=p_tier and state<>'rejected';
 if found then return code;end if;
 if p_quantity is null or p_quantity not between 1 and 20 then raise exception 'quantity';end if;
 if (select coalesce(sum(quantity),0) from public.event_passes where event_id=p_event and tier_id=p_tier and state<>'rejected') + p_quantity > (tier->>'limit')::int then raise exception 'sold_out';end if;
 if p_method in ('Monime','Orange Web') then raise exception 'method';end if;
 instant:=cost=0;
 if not instant and (p_method is null or not coalesce(public.offline_options() ? p_method,p_method=any(e.ticket_methods),false)) then raise exception 'method';end if;
 if not instant and (ref is null or length(ref) not between 4 and 90) then raise exception 'reference';end if;
 insert into public.event_passes(event_id,member_id,email,tier_id,tier_name,quantity,price_sle,payment_method,reference,state,demo,issued_at)
 values(p_event,auth.uid(),buyer,p_tier,(tier->>'name')||case when p_quantity>1 then ' · Admits '||p_quantity else '' end,p_quantity,cost*p_quantity,case when not instant then p_method end,case when not instant then ref end,case when instant then 'issued' else 'review' end,e.ticket_demo,case when instant then now() end)
 returning id into code;
 return code;
end $function$;

revoke all on function private.book_group_pass(uuid,uuid,numeric,text,text,integer) from public,anon,authenticated,service_role;

CREATE OR REPLACE FUNCTION public.book_event_pass(p_event uuid, p_tier uuid, p_price numeric, p_reference text DEFAULT NULL::text, p_method text DEFAULT NULL::text)
 RETURNS uuid
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
begin
 return private.book_group_pass(p_event,p_tier,p_price,p_reference,p_method,1);
end $function$;

CREATE OR REPLACE FUNCTION private.reserve_group_ticket(p_member uuid, p_event uuid, p_tier uuid, p_price numeric, p_mode text, p_token text, p_holder text, p_provider text, p_quantity integer DEFAULT 1)
 RETURNS uuid
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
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
 if p_quantity is null or p_quantity not between 1 and 20 then raise exception 'quantity';end if;
 if (select coalesce(sum(quantity),0) from public.event_passes where event_id=p_event and tier_id=p_tier and state<>'rejected') + p_quantity > (tier->>'limit')::int then raise exception 'sold_out';end if;

 insert into public.event_passes(event_id,member_id,guest_id,holder,email,tier_id,tier_name,quantity,price_sle,payment_method,state,demo,checkout_mode)
 values(p_event,p_member,g.id,p_holder,buyer,p_tier,(tier->>'name')||case when p_quantity>1 then ' · Admits '||p_quantity else '' end,p_quantity,cost*p_quantity,p_provider,'pending',p_mode='sandbox',p_mode) returning id into code;
 return code;
end $function$;

revoke all on function private.reserve_group_ticket(uuid,uuid,uuid,numeric,text,text,text,text,integer) from public,anon,authenticated,service_role;

CREATE OR REPLACE FUNCTION private.reserve_ticket(p_member uuid, p_event uuid, p_tier uuid, p_price numeric, p_mode text, p_token text, p_holder text, p_provider text)
 RETURNS uuid
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
begin
 return private.reserve_group_ticket(p_member,p_event,p_tier,p_price,p_mode,p_token,p_holder,p_provider,1);
end $function$;

CREATE OR REPLACE FUNCTION public.verified_member_form(p_member uuid, p_action text, p_fields jsonb)
 RETURNS text
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare result text; prior text:=current_setting('request.jwt.claim.sub',true);
begin
 if not private.is_active_member(p_member) then
   raise exception 'Active member required' using errcode = '42501';
 end if;
 perform set_config('request.jwt.claim.sub',p_member::text,true);
 case p_action
 when 'enroll_class' then result:=public.enroll_class((p_fields->>'p_class')::uuid,(p_fields->>'p_revision')::int);
 when 'submit_class_payment' then perform public.submit_class_payment((p_fields->>'p_id')::uuid,p_fields->>'p_method',p_fields->>'p_reference');
 when 'cast_vote' then result:=public.cast_vote((p_fields->>'p_round')::uuid,(p_fields->>'p_contestant')::uuid,(p_fields->>'p_revision')::int,p_fields->>'p_method',p_fields->>'p_reference');
 when 'book_event_pass' then result:=private.book_group_pass((p_fields->>'p_event')::uuid,(p_fields->>'p_tier')::uuid,(p_fields->>'p_price')::numeric,p_fields->>'p_reference',p_fields->>'p_method',coalesce((p_fields->>'p_quantity')::integer,1))::text;
 when 'my_email_updates' then result:=public.my_email_updates((p_fields->>'p_enabled')::boolean)::text;
 else raise exception 'Invalid action';
 end case;
 perform set_config('request.jwt.claim.sub',coalesce(prior,''),true);
 return result;
end $function$;

CREATE OR REPLACE FUNCTION public.begin_hosted(p_member uuid, p_token text, p_mode text, p_order jsonb)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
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
  src:=private.reserve_group_ticket(p_member,dest,(p_order->>'tier')::uuid,(p_order->>'price')::numeric,p_mode,p_token,p_order->>'holder',provider_name,coalesce((p_order->>'quantity')::integer,1));
  select * into strict t from public.event_passes where id=src for update;
  if t.quantity<>coalesce((p_order->>'quantity')::integer,1) or t.checkout_mode is distinct from p_mode or t.state<>'pending' then raise exception 'existing';end if;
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
end $function$;

create or replace function public.event_roster(p_event uuid) returns jsonb language plpgsql stable security definer set search_path='' as $$
begin
 if public.is_staff() is not true then raise exception 'forbidden';end if;
 return (select coalesce(jsonb_agg(to_jsonb(r) order by r.created desc,r.id),'[]') from (
 select p.id,'pass' as source,case when p.guest_id is null then 'Member' else 'Guest' end as buyer,
 coalesce(nullif(p.holder,''),m.full_name) as name,case when p.email like '%@guest.invalid' then 'Browser guest' else p.email end as email,null::text as phone,null::text as company,p.tier_name as tier,p.quantity as quantity,p.price_sle as amount,'SLE' as currency,
 null::text as code,p.state as state,p.demo,p.checked_at as checked,c.email as operator,p.voided_at as voided,p.void_reason as reason,v.email as invalidator,p.created_at as created,p.issued_at is not null as issued,p.payment_method as method
 from public.event_passes p left join public.profiles m on m.id=p.member_id left join public.console_profiles c on c.id=p.checked_by left join public.console_profiles v on v.id=p.voided_by where p.event_id=p_event
 union all
 select o.id,'order','Legacy',o.attendee_name,o.email,o.phone,o.attendee_company,coalesce(t.name,o.tier_label,'Removed ticket'),o.quantity,o.amount_kes,o.currency,
 o.ticket_code,o.status,false,o.checked_in_at,c.email,o.voided_at,o.void_reason,v.email,o.created_at,o.status='paid',o.provider
 from public.orders o left join public.ticket_types t on t.id=o.ticket_type_id left join public.console_profiles c on c.id=o.checked_in_by left join public.console_profiles v on v.id=o.voided_by where o.event_id=p_event and o.kind='ticket'
 ) r);
end $$;
