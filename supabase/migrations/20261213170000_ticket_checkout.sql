alter table public.events add column ticket_methods text[] not null default '{}'
 check(ticket_methods <@ array['Orange Money','Afrimoney','Cash']::text[]);
grant select(ticket_methods) on public.events to anon;
alter table public.event_passes add column payment_method text check(payment_method in ('Orange Money','Afrimoney','Cash'));

drop function public.book_event_pass(uuid,uuid,numeric,text);
create function public.book_event_pass(p_event uuid,p_tier uuid,p_price numeric,p_reference text default null,p_method text default null)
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
 instant:=cost=0;
 if not instant and (p_method is null or not coalesce(p_method=any(e.ticket_methods),false)) then raise exception 'method';end if;
 if not instant and (ref is null or length(ref) not between 4 and 90) then raise exception 'reference';end if;
 insert into public.event_passes(event_id,member_id,email,tier_id,tier_name,price_sle,payment_method,reference,state,demo,issued_at)
 values(p_event,auth.uid(),buyer,p_tier,tier->>'name',cost,case when not instant then p_method end,case when not instant then ref end,case when instant then 'issued' else 'review' end,e.ticket_demo,case when instant then now() end)
 returning id into code;
 return code;
end $$;

revoke all on function public.book_event_pass(uuid,uuid,numeric,text,text) from public,anon;
grant execute on function public.book_event_pass(uuid,uuid,numeric,text,text) to authenticated;
