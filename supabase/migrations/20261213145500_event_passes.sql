alter table public.events
 add column ticket_tiers jsonb not null default '[]'::jsonb check(jsonb_typeof(ticket_tiers)='array' and jsonb_array_length(ticket_tiers)<=20),
 add column ticket_instructions text not null default '',
 add column ticket_demo boolean not null default false;
grant select(ticket_tiers,ticket_instructions,ticket_demo) on public.events to anon;

create table public.event_passes(
 id uuid primary key default gen_random_uuid(),
 event_id uuid not null references public.events(id) on delete restrict,
 member_id uuid not null references auth.users(id) on delete restrict,
 email text not null,
 tier_id uuid not null,
 tier_name text not null,
 price_sle numeric(12,2) not null check(price_sle>=0),
 reference text,
 state text not null check(state in ('review','issued','rejected','used')),
 demo boolean not null default false,
 created_at timestamptz not null default now(),
 issued_at timestamptz,
 checked_at timestamptz,
 checked_by uuid references auth.users(id),
 reviewed_by uuid references auth.users(id)
);
create unique index event_pass_once on public.event_passes(member_id,event_id,tier_id) where state<>'rejected';
create unique index event_pass_payment on public.event_passes(lower(reference)) where reference is not null and state<>'rejected';
create index event_pass_inventory on public.event_passes(event_id,tier_id,state);
alter table public.event_passes enable row level security;
revoke all on public.event_passes from anon,authenticated,public;
grant select on public.event_passes to authenticated;
create policy pass_access on public.event_passes for select to authenticated
 using(member_id=(select auth.uid()) or (select public.is_staff()));

create function public.book_event_pass(p_event uuid,p_tier uuid,p_price numeric,p_reference text default null)
returns uuid language plpgsql security definer set search_path='' as $$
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
 select t into tier from jsonb_array_elements(e.ticket_tiers) t where t->>'id'=p_tier::text;
 if tier is null or (tier->>'opens')::timestamptz>now() or (tier->>'closes')::timestamptz<=now() then raise exception 'closed';end if;
 cost:=(tier->>'price')::numeric;
 if cost is null or cost<0 or cost<>round(cost,2) or cost is distinct from p_price then raise exception 'changed';end if;
 select id into code from public.event_passes where member_id=auth.uid() and event_id=p_event and tier_id=p_tier and state<>'rejected';
 if found then return code;end if;
 if (select count(*) from public.event_passes where event_id=p_event and tier_id=p_tier and state<>'rejected') >= (tier->>'limit')::int then raise exception 'sold_out';end if;
 instant:=e.ticket_demo or cost=0;
 if not instant and (ref is null or length(ref) not between 4 and 90) then raise exception 'reference';end if;
 insert into public.event_passes(event_id,member_id,email,tier_id,tier_name,price_sle,reference,state,demo,issued_at)
 values(p_event,auth.uid(),buyer,p_tier,tier->>'name',cost,case when not instant then ref end,case when instant then 'issued' else 'review' end,e.ticket_demo,case when instant then now() end)
 returning id into code;
 return code;
end $$;

create function public.manage_event_pass(p_pass uuid,p_action text)
returns void language plpgsql security definer set search_path='' as $$
declare e public.events; ticket public.event_passes;
begin
 if public.is_staff() is not true or public.can_edit() is not true then raise exception 'forbidden'; end if;
 select * into ticket from public.event_passes where id=p_pass for update;
 if not found then raise exception 'unknown';end if;
 select * into e from public.events where id=ticket.event_id for share;
 if p_action='reject' and ticket.state='review' then
 update public.event_passes set state='rejected',reviewed_by=auth.uid() where id=p_pass;
 elsif e.cancelled or e.deleted_at is not null or e.published_at is null or e.published_at>now() or ticket.demo<>e.ticket_demo then raise exception 'closed';
 elsif p_action='approve' and ticket.state='review' then
 update public.event_passes set state='issued',issued_at=now(),reviewed_by=auth.uid() where id=p_pass;
 elsif p_action='checkin' and ticket.state='issued' and (e.ends_at is null or e.ends_at>now()) then
 update public.event_passes set state='used',checked_at=now(),checked_by=auth.uid() where id=p_pass;
 else raise exception 'unavailable';end if;
end $$;
revoke all on function public.book_event_pass(uuid,uuid,numeric,text),public.manage_event_pass(uuid,text) from public,anon;
grant execute on function public.book_event_pass(uuid,uuid,numeric,text),public.manage_event_pass(uuid,text) to authenticated;

create function public.ticket_availability(p_event uuid)
returns table(tier_id uuid,reserved bigint) language sql stable security definer set search_path='' as $$
 select t.tier_id,count(*) from public.event_passes t join public.events e on e.id=t.event_id
 where e.id=p_event and e.published_at<=now() and e.deleted_at is null and t.state<>'rejected' group by t.tier_id;
$$;
revoke all on function public.ticket_availability(uuid) from public;
grant execute on function public.ticket_availability(uuid) to anon,authenticated;
