-- Keep historical invoice data intact. Remove only unused legacy configuration.
delete from public.billing_methods b where id in ('mpesa','airtel','card') and not enabled
 and not exists(select from public.billing_secrets where method_id=b.id);
insert into public.billing_methods(id) values ('monime_sandbox'),('monime_live') on conflict do nothing;
grant select,update on public.billing_methods to service_role;
grant select,insert,update on public.billing_secrets to service_role;
grant select,update on public.event_passes to service_role;
alter table public.events drop constraint events_ticket_methods_check,
 add constraint events_ticket_methods_check check(ticket_methods <@ array['Orange Money','Afrimoney','Cash','Monime']::text[]);
alter table public.event_passes drop constraint event_passes_state_check,drop constraint event_passes_payment_method_check,
 add column checkout_mode text check(checkout_mode in ('sandbox','live')),
 add column checkout_session text unique,
 add column checkout_event text unique,
 add constraint event_passes_state_check check(state in ('pending','review','issued','used','rejected')),
 add constraint event_passes_payment_method_check check(payment_method in ('Orange Money','Afrimoney','Cash','Monime')),
 add constraint checkout_consistency check((payment_method is not distinct from 'Monime')=(checkout_mode is not null)
 and (state<>'pending' or checkout_mode is not null) and (checkout_mode is null or (state<>'review' and demo=(checkout_mode='sandbox'))));

-- A typed reference can never stand in for hosted checkout.
create or replace function public.book_event_pass(p_event uuid,p_tier uuid,p_price numeric,p_reference text default null,p_method text default null)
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
 if e.ticket_demo then raise exception 'preview_only';end if;
 select t into tier from jsonb_array_elements(e.ticket_tiers) t where t->>'id'=p_tier::text;
 if tier is null or (tier->>'opens')::timestamptz>now() or (tier->>'closes')::timestamptz<=now() then raise exception 'closed';end if;
 cost:=(tier->>'price')::numeric;
 if cost is null or cost<0 or cost<>round(cost,2) or cost is distinct from p_price then raise exception 'changed';end if;
 select id into code from public.event_passes where member_id=auth.uid() and event_id=p_event and tier_id=p_tier and state<>'rejected';
 if found then return code;end if;
 if (select count(*) from public.event_passes where event_id=p_event and tier_id=p_tier and state<>'rejected') >= (tier->>'limit')::int then raise exception 'sold_out';end if;
 if p_method='Monime' then raise exception 'method';end if;
 instant:=cost=0;
 if not instant and (p_method is null or not coalesce(p_method=any(e.ticket_methods),false)) then raise exception 'method';end if;
 if not instant and (ref is null or length(ref) not between 4 and 90) then raise exception 'reference';end if;
 insert into public.event_passes(event_id,member_id,email,tier_id,tier_name,price_sle,payment_method,reference,state,demo,issued_at)
 values(p_event,auth.uid(),buyer,p_tier,tier->>'name',cost,case when not instant then p_method end,case when not instant then ref end,case when instant then 'issued' else 'review' end,e.ticket_demo,case when instant then now() end)
 returning id into code;
 return code;
end $$;


create function public.reserve_checkout(p_member uuid,p_event uuid,p_tier uuid,p_price numeric,p_mode text)
returns uuid language plpgsql security definer set search_path='' as $$
declare e public.events; tier jsonb; buyer text; cost numeric; code uuid;
begin
 select u.email into buyer from auth.users u join public.profiles p on p.id=u.id
 where u.id=p_member and u.email_confirmed_at is not null and p.suspended_at is null;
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
 select id into code from public.event_passes where member_id=p_member and event_id=p_event and tier_id=p_tier and state<>'rejected';
 if found then return code;end if;
 if (select count(*) from public.event_passes where event_id=p_event and tier_id=p_tier and state<>'rejected') >= (tier->>'limit')::int then raise exception 'sold_out';end if;

 insert into public.event_passes(event_id,member_id,email,tier_id,tier_name,price_sle,payment_method,state,demo,checkout_mode)
 values(p_event,p_member,buyer,p_tier,tier->>'name',cost,'Monime','pending',p_mode='sandbox',p_mode) returning id into code;
 return code;
end $$;
revoke all on function public.reserve_checkout(uuid,uuid,uuid,numeric,text) from public,anon,authenticated;
grant execute on function public.reserve_checkout(uuid,uuid,uuid,numeric,text) to service_role;

-- Called only after fetching the canonical session from the gateway. The row lock
-- serialises return URL reconciliation, webhook retries and double clicks.
create function public.settle_checkout(p_id uuid,p_mode text,p_session text,p_minor bigint,p_status text,p_event text default null)
returns text language plpgsql security definer set search_path='' as $$
declare t public.event_passes; outcome text;
begin
 select * into t from public.event_passes where id=p_id for update;
 if not found or t.checkout_mode is null or t.checkout_mode is distinct from p_mode
 or nullif(p_session,'') is null or (t.checkout_session is not null and t.checkout_session<>p_session)
 or (t.price_sle*100) is distinct from p_minor::numeric then raise exception 'mismatch';end if;
 if t.state<>'pending' then return t.state;end if;
 outcome:=case p_status when 'completed' then 'issued' when 'expired' then 'rejected' when 'cancelled' then 'rejected' when 'pending' then 'pending' end;
 if outcome is null then raise exception 'status'; end if;
 if outcome='issued' and not exists(select from public.events where id=t.event_id and not cancelled and not ticket_demo and deleted_at is null and published_at<=now()) then raise exception 'event_changed'; end if;
 update public.event_passes set checkout_session=p_session,checkout_event=case when outcome<>'pending' then p_event end,
 state=outcome,issued_at=case when outcome='issued' then now() end where id=t.id;
 return outcome;
end $$;
revoke all on function public.settle_checkout(uuid,text,text,bigint,text,text) from public,anon,authenticated;
grant execute on function public.settle_checkout(uuid,text,text,bigint,text,text) to service_role;
