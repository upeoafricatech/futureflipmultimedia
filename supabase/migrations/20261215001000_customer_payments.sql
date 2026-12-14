-- Customer payments only. Business invoices remain in public.payments.
-- Keep one stable reference per purchase, including corrected submissions.
create table private.customer_payments (
 code text primary key default ('FFP-'||upper(left(replace(gen_random_uuid()::text,'-',''),16))),
 kind text not null check(kind in ('ticket','vote','class')),
 source_id uuid not null,
 destination uuid not null,
 owner_id uuid not null,
 guest boolean not null,
 title text not null,
 amount_minor bigint not null check(amount_minor>0),
 currency text not null check(currency ~ '^[A-Z]{3}$'),
 method text,
 reference text,
 status text not null check(status in ('due','pending','review','paid','rejected','cancelled','refunded')),
 created_at timestamptz not null,
 paid_at timestamptz,
 refunded_at timestamptz,
 history jsonb not null default '[]',
 unique(kind,source_id)
);
alter table private.customer_payments enable row level security;
create policy internal_only on private.customer_payments for all using(false) with check(false);
revoke all on private.customer_payments from public,anon,authenticated,service_role;
create index customer_history on private.customer_payments(owner_id,guest,created_at desc);

-- Resolve amount and owner from the authoritative source, never a browser payload.
create view private.payment_sources as
 select 'ticket'::text kind,p.id source_id,p.id destination,coalesce(p.member_id,p.guest_id) owner_id,
 p.guest_id is not null guest,p.event_title||' · '||p.tier_name title,(p.price_sle*100)::bigint amount_minor,
 'SLE'::text currency,p.payment_method as method,p.reference,
 case when p.state in ('issued','used') then 'paid'
      when p.state='rejected' and p.checkout_mode is not null then 'cancelled' else p.state end status,
 p.created_at,p.issued_at paid_at,null::timestamptz refunded_at
 from public.event_passes p where not p.demo and p.checkout_mode is distinct from 'sandbox' and p.price_sle>0
 union all
 select 'vote',v.id,v.round_id,v.voter_id,exists(select from private.guests g where g.id=v.voter_id),
 r.title||' · '||r.season_label,(r.fee*100)::bigint,r.currency,v.method,v.reference,
 case v.status when 'counted' then 'paid' when 'pending' then 'review' else 'rejected' end,
 v.created_at,case when v.status='counted' then v.reviewed_at end,null
 from public.votes v join public.voting_rounds r on r.id=v.round_id where r.fee>0 and v.method is not null
 union all
 select 'class',e.id,e.class_id,e.member_id,false,c.title,(e.amount*100)::bigint,e.currency,e.method,e.reference,
 case e.status when 'pending' then 'due' when 'submitted' then 'review' when 'confirmed' then 'paid' else e.status end,
 e.created_at,case when e.status='confirmed' then e.reviewed_at end,
 case when e.status='refunded' then e.reviewed_at end
 from public.enrollments e join public.masterclasses c on c.id=e.class_id
 where e.amount>0 and e.status<>'waitlisted';
revoke all on private.payment_sources from public,anon,authenticated,service_role;

create function private.capture_payment() returns trigger language plpgsql security definer set search_path='' as $$
begin
 insert into private.customer_payments as t
 (kind,source_id,destination,owner_id,guest,title,amount_minor,currency,method,reference,status,created_at,paid_at,refunded_at)
 select * from private.payment_sources where kind=tg_argv[0] and source_id=new.id
 on conflict(kind,source_id) do update set
 method=excluded.method,reference=excluded.reference,status=excluded.status,
 paid_at=coalesce(t.paid_at,excluded.paid_at),refunded_at=coalesce(t.refunded_at,excluded.refunded_at),
 history=t.history||jsonb_build_array(jsonb_build_object('status',t.status,'method',t.method,'reference',t.reference,
 'changedAt',clock_timestamp(),'actor',auth.uid()))
 where (t.status,t.method,t.reference) is distinct from (excluded.status,excluded.method,excluded.reference);
 return new;
end $$;
revoke all on function private.capture_payment() from public,anon,authenticated;
create trigger capture_ticket after insert or update of state,payment_method,reference on public.event_passes
 for each row execute function private.capture_payment('ticket');
create trigger capture_vote after insert or update of status,method,reference on public.votes
 for each row execute function private.capture_payment('vote');
create trigger capture_class after insert or update of status,method,reference on public.enrollments
 for each row execute function private.capture_payment('class');
insert into private.customer_payments
(kind,source_id,destination,owner_id,guest,title,amount_minor,currency,method,reference,status,created_at,paid_at,refunded_at)
select * from private.payment_sources on conflict(kind,source_id) do nothing;

create function private.customer_history(p_owner uuid,p_guest boolean,p_code text)
returns jsonb language sql stable set search_path='' as $$
 select coalesce(jsonb_agg(jsonb_build_object(
 'code',code,'kind',kind,'destination',destination,'title',title,'minor',amount_minor,'currency',currency,
 'method',method,'reference',reference,'status',status,'created',created_at,'paid',paid_at,'refunded',refunded_at
 ) order by created_at desc,code),'[]')
 from private.customer_payments where owner_id=p_owner and guest=p_guest
 and (p_code is null or (code=p_code and status in ('paid','refunded')))
$$;
create function public.member_payments(p_code text default null) returns jsonb language sql stable security definer set search_path='' as $$
 select case when public.is_active_member() then private.customer_history(auth.uid(),false,p_code) end
$$;
create function public.guest_payments(token text,p_code text default null) returns jsonb language sql stable security definer set search_path='' as $$
 select private.customer_history(g.id,true,p_code) from private.guest_session(token) g where g.id is not null
$$;
revoke all on function private.customer_history(uuid,boolean,text),public.member_payments(text),public.guest_payments(text,text) from public,anon,authenticated,service_role;
grant execute on function public.member_payments(text) to authenticated;
grant execute on function public.guest_payments(text,text) to service_role;
