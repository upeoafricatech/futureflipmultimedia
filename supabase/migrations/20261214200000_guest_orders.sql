-- Guest IDs never create auth.users. Only server actions can exchange an
-- email challenge or present a session digest. No client table privileges.
create table private.guests (
 id uuid primary key default gen_random_uuid(), email text unique not null
);
create table private.guest_access (
 id uuid primary key, email text not null, created_at timestamptz not null default now(),
 code_hash text, attempts int not null default 0, session_hash text unique,
 expires_at timestamptz not null default now()+interval '10 minutes'
);
create index guest_access_email on private.guest_access(email,created_at);
create table private.guest_samples (
 id uuid primary key default gen_random_uuid(), guest_id uuid not null references private.guests,
 event_id uuid not null, tier_id uuid not null, holder text not null, title text not null,
 tier text not null, price numeric not null, starts timestamptz not null, ends timestamptz,
 venue text, issued timestamptz not null default now(), unique(guest_id,event_id,tier_id)
);
alter table private.guests enable row level security;
alter table private.guest_access enable row level security;
alter table private.guest_samples enable row level security;
revoke all on private.guests,private.guest_access,private.guest_samples from public,anon,authenticated;
create policy guests_closed on private.guests for all using(false) with check(false);
create policy access_closed on private.guest_access for all using(false) with check(false);
create policy samples_closed on private.guest_samples for all using(false) with check(false);

alter table public.event_passes alter column member_id drop not null,
 add column guest_id uuid references private.guests,
 add column holder text,
 add constraint one_pass_owner check ((member_id is null) <> (guest_id is null));
create unique index guest_tier on public.event_passes(guest_id,event_id,tier_id) where state<>'rejected';

-- Share the existing ballot uniqueness and review pipeline. A guest voter_id
-- is a private guest UUID. Serialize guest and member inserts for the same email.
create function private.check_guest_duplicates() returns trigger
language plpgsql security definer set search_path='' as $$
declare address text;
begin
 if tg_table_name='votes' then
  select email into address from private.guests where id=new.voter_id;
  if not found then select lower(email) into address from auth.users where id=new.voter_id; end if;
  perform pg_advisory_xact_lock(hashtextextended(address,42));
  if exists(select from public.votes v where v.round_id=new.round_id and v.voter_id<>new.voter_id
    and (v.voter_id in (select id from private.guests where email=address)
     or v.voter_id in (select id from auth.users where lower(email)=address))) then
    raise exception 'This email has already voted in this round.';
  end if;
 else
  if exists(select from public.event_passes p where p.event_id=new.event_id and p.tier_id=new.tier_id
   and lower(p.email)=lower(new.email) and p.state<>'rejected' and p.guest_id is distinct from new.guest_id)
   then raise exception 'already_booked'; end if;
 end if;
 return new;
end $$;
revoke all on function private.check_guest_duplicates() from public,anon,authenticated;
create trigger one_email_vote before insert on public.votes for each row execute function private.check_guest_duplicates();
create trigger one_email_ticket before insert on public.event_passes for each row execute function private.check_guest_duplicates();

create function public.guest_access(p_action text,p jsonb) returns jsonb
language plpgsql security definer set search_path='' as $$
declare a private.guest_access; address text:=lower(trim(p->>'email'));
begin
 if p_action='request' then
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
end $$;

create function private.guest_session(token text) returns private.guests
language sql stable set search_path='' as $$
 select g.* from private.guests g join private.guest_access a using(email)
 where a.session_hash=token and a.expires_at>now() and a.code_hash is null
 and not exists(select from auth.users u left join public.profiles pr on pr.id=u.id
   where lower(u.email)=g.email and (private.is_staff_identity(u.id) or pr.suspended_at is not null or u.banned_until>now()))
$$;

create function public.guest_history(token text) returns jsonb
language sql security definer set search_path='' as $$
 select jsonb_build_object('email',g.email,
 'tickets',coalesce((select jsonb_agg(jsonb_build_object('id',p.id,'slug',case when e.published_at<=now() and e.deleted_at is null then e.slug end,'tierId',p.tier_id,'holder',p.holder,'state',p.state,'title',p.event_title,
 'tier',p.tier_name,'price',p.price_sle,'starts',p.event_start,'ends',p.event_end,'venue',p.event_venue,
 'issued',p.issued_at,'cancelled',p.event_cancelled,'listed',e.deleted_at is null and e.published_at is not null and e.published_at<=now())
 order by p.created_at desc) from public.event_passes p join public.events e on e.id=p.event_id where p.guest_id=g.id),'[]'),
 'samples',coalesce((select jsonb_agg(to_jsonb(s)-'guest_id' order by issued desc) from private.guest_samples s where s.guest_id=g.id),'[]'),
 'votes',coalesce((select jsonb_agg(jsonb_build_object('round',v.round_id,'pick',v.contestant_id,'status',v.status,
 'created',v.created_at,'title',r.title,'artist',case when c.consent and c.published then c.stage_name else 'Withdrawn contestant' end) order by v.created_at desc)
 from public.votes v join public.voting_rounds r on r.id=v.round_id join public.contestants c on c.id=v.contestant_id
 where v.voter_id=g.id),'[]')) from private.guest_session(token) g where g.id is not null
$$;

create function public.guest_vote(token text,p_round uuid,p_contestant uuid,p_revision int,p_method text,p_reference text)
returns text language plpgsql security definer set search_path='' as $$
declare r public.voting_rounds; uid uuid:=(private.guest_session(token)).id; result text; ballot uuid;
begin
 if uid is null then raise exception 'Verify your email again.';end if;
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
 on conflict(round_id,voter_id) do update set reference=excluded.reference,method=excluded.method,status='pending',created_at=clock_timestamp(),reviewed_by=null,reviewed_at=null
 where votes.status='rejected' and votes.contestant_id=excluded.contestant_id returning id into ballot;
 if not found then raise exception 'You have already voted in this round.';end if;
 if clock_timestamp()>=r.closes_at then raise exception 'Voting is closed.';end if;
 return ballot::text;
exception when unique_violation then raise exception 'Payment reference already in use.';
end $$;


create function public.guest_ticket(token text,p_holder text,p_demo boolean,p_event uuid,p_tier uuid,p_price numeric,p_reference text default null,p_method text default null)
returns uuid language plpgsql security definer set search_path='' as $$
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
 if (select count(*) from public.event_passes where event_id=p_event and tier_id=p_tier and state<>'rejected') >= (tier->>'limit')::int then raise exception 'sold_out';end if;
 if e.ticket_demo then
  if cost>0 and (p_method is null or not coalesce(p_method=any(e.ticket_methods),false)) then raise exception 'method';end if;
  insert into private.guest_samples(guest_id,event_id,tier_id,holder,title,tier,price,starts,ends,venue)
  values(g.id,e.id,p_tier,p_holder,e.title,tier->>'name',cost,e.starts_at,e.ends_at,e.venue)
  on conflict(guest_id,event_id,tier_id) do nothing returning id into code;
  if code is null then raise exception 'already_booked';end if;
  return code;
 end if;
 if p_method='Monime' then raise exception 'method';end if;
 instant:=cost=0;
 if not instant and (p_method is null or not coalesce(p_method=any(e.ticket_methods),false)) then raise exception 'method';end if;
 if not instant and (ref is null or length(ref) not between 4 and 90) then raise exception 'reference';end if;
 insert into public.event_passes(event_id,guest_id,holder,email,tier_id,tier_name,price_sle,payment_method,reference,state,demo,issued_at)
 values(p_event,g.id,p_holder,buyer,p_tier,tier->>'name',cost,case when not instant then p_method end,case when not instant then ref end,case when instant then 'issued' else 'review' end,e.ticket_demo,case when instant then now() end)
 returning id into code;
 return code;
end $$;



-- Resolve notification recipients from persisted ownership, never form fields.
create function public.guest_notice(kind text,item uuid) returns jsonb
language sql security definer set search_path='' as $$
 select jsonb_build_object('email',g.email,'status',n.status,'title',n.title)
 from private.guests g join (
 select guest_id,state as status,event_title as title from public.event_passes where kind='ticket' and id=item
 union all select guest_id,'demo',title from private.guest_samples where kind='demo' and id=item
 union all select voter_id,v.status,r.title from public.votes v join public.voting_rounds r on r.id=v.round_id where kind='vote' and v.id=item
 ) n on n.guest_id=g.id
$$;
revoke all on function private.guest_session(text),public.guest_access(text,jsonb),public.guest_history(text),
 public.guest_vote(text,uuid,uuid,int,text,text),public.guest_ticket(text,text,boolean,uuid,uuid,numeric,text,text),
 public.guest_notice(text,uuid) from public,anon,authenticated;
grant execute on function public.guest_access(text,jsonb),public.guest_history(text),
 public.guest_vote(text,uuid,uuid,int,text,text),public.guest_ticket(text,text,boolean,uuid,uuid,numeric,text,text),
 public.guest_notice(text,uuid) to service_role;
