create schema if not exists private;

-- Console identities, including pending and former staff, are never members.
create function private.is_staff_identity(p_id uuid) returns boolean
language sql stable set search_path = '' as $$
  select exists (select 1 from public.console_profiles where id = p_id)
    or exists (select 1 from public.user_roles where user_id = p_id and role <> 'member');
$$;

create function private.is_active_member(p_id uuid) returns boolean
language sql stable set search_path = '' as $$
  select exists (
    select 1 from auth.users u
    join public.profiles p on p.id = u.id
    join public.user_roles r on r.user_id = u.id and r.role = 'member'
    where u.id = p_id and u.email_confirmed_at is not null and p.suspended_at is null
      and u.deleted_at is null and (u.banned_until is null or u.banned_until <= now())
  ) and not private.is_staff_identity(p_id);
$$;

create function public.is_active_member() returns boolean
language sql stable security definer set search_path = '' as $$
  select private.is_active_member((select auth.uid()));
$$;
revoke all on function private.is_staff_identity(uuid), private.is_active_member(uuid)
  from public, anon, authenticated;
revoke all on function public.is_active_member() from public, anon, authenticated;
grant execute on function public.is_active_member() to authenticated;

create table public.account_audit (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  actor_id uuid not null,
  actor_email text not null,
  subject_id uuid not null,
  subject_email text not null,
  change_type text not null check (change_type in ('member_role','member_suspension','staff_role')),
  previous_value text not null,
  new_value text not null
);
create index account_audit_recent on public.account_audit (created_at desc, id desc);
alter table public.account_audit enable row level security;
revoke all on public.account_audit from public, anon, authenticated;
grant select on public.account_audit to authenticated;
create policy account_audit_owner_read on public.account_audit for select to authenticated
  using ((select public.is_owner()));

create function public.console_members(p_query text default '', p_offset integer default 0)
returns table (id uuid, email text, full_name text, joined_at timestamptz,
  verified boolean, suspended boolean, has_member_role boolean)
language plpgsql stable security definer set search_path = '' as $$
declare term text := lower(left(trim(coalesce(p_query, '')), 120));
begin
  if not public.is_owner() then
    raise exception 'Owner access required' using errcode = '42501';
  end if;

  return query
    select u.id, u.email::text, p.full_name, u.created_at,
      u.email_confirmed_at is not null, p.suspended_at is not null,
      exists (select 1 from public.user_roles r where r.user_id = u.id and r.role = 'member')
    from auth.users u
    join public.profiles p on p.id = u.id
    where u.email is not null and u.deleted_at is null and not private.is_staff_identity(u.id)
      and (term = '' or strpos(lower(u.email), term) > 0
        or strpos(lower(coalesce(p.full_name, '')), term) > 0)
    order by u.created_at desc, u.id desc
    limit 26 offset greatest(coalesce(p_offset, 0), 0);
end;
$$;

create function public.manage_member_access(p_member uuid, p_change text, p_enabled boolean)
returns void language plpgsql security definer set search_path = '' as $$
declare
  actor uuid := auth.uid();
  target_email text;
  is_suspended boolean;
  prior boolean;
begin
  if not public.is_owner() then
    raise exception 'Owner access required' using errcode = '42501';
  end if;
  if p_change is null or p_change not in ('member_role','member_suspension') or p_enabled is null then
    raise exception 'Invalid member change' using errcode = '22023';
  end if;

  select u.email, p.suspended_at is not null into target_email, is_suspended
  from public.profiles p join auth.users u on u.id = p.id
  where p.id = p_member and u.deleted_at is null for update of p, u;
  if target_email is null or private.is_staff_identity(p_member) then
    raise exception 'Member account not found' using errcode = '22023';
  end if;

  if p_change = 'member_role' then
    select exists (select 1 from public.user_roles where user_id = p_member and role = 'member') into prior;
    if prior = p_enabled then return; end if;
    if p_enabled then
      insert into public.user_roles (user_id, role) values (p_member, 'member');
    else
      delete from public.user_roles where user_id = p_member and role = 'member';
    end if;
  else
    prior := is_suspended;
    if prior = p_enabled then return; end if;
    update public.profiles set suspended_at = case when p_enabled then now() end,
      updated_at = now() where id = p_member;
  end if;

  insert into public.account_audit (actor_id, actor_email, subject_id, subject_email,
    change_type, previous_value, new_value)
  select actor, c.email, p_member, target_email, p_change, prior::text, p_enabled::text
  from public.console_profiles c where c.id = actor;
end;
$$;

revoke all on function public.console_members(text, integer),
  public.manage_member_access(uuid, text, boolean) from public, anon, authenticated;
grant execute on function public.console_members(text, integer),
  public.manage_member_access(uuid, text, boolean) to authenticated;

create function private.audit_staff_role_change() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  insert into public.account_audit (actor_id, actor_email, subject_id, subject_email,
    change_type, previous_value, new_value)
  select auth.uid(), c.email, new.id, new.email, 'staff_role', old.role, new.role
  from public.console_profiles c where c.id = auth.uid();
  return new;
end;
$$;

create trigger audit_staff_role_change after update of role on public.console_profiles
for each row when (old.role is distinct from new.role)
execute function private.audit_staff_role_change();
revoke all on function private.audit_staff_role_change() from public, anon, authenticated;

-- The public app checks membership too, but enforce it at the data boundary.
drop policy enrollment_read on public.enrollments;
create policy enrollment_read on public.enrollments for select to authenticated
  using ((member_id = (select auth.uid()) and (select public.is_active_member()))
    or (select public.is_staff()));

drop policy personal_ballots on public.votes;
create policy personal_ballots on public.votes for select to authenticated
  using ((voter_id = (select auth.uid()) and (select public.is_active_member()))
    or (select public.can_edit()));

drop policy pass_access on public.event_passes;
create policy pass_access on public.event_passes for select to authenticated
  using ((member_id = (select auth.uid()) and (select public.is_active_member()))
    or (select public.is_staff()));

alter policy own_reads on public.event_reads
  using (member_id = (select auth.uid()) and (select public.is_active_member()));
alter policy own_insert on public.event_reads
  with check (member_id = (select auth.uid()) and (select public.is_active_member())
    and public.visible_event_version(event_id, version));
alter policy own_update on public.event_reads
  using (member_id = (select auth.uid()) and (select public.is_active_member()))
  with check (member_id = (select auth.uid()) and (select public.is_active_member())
    and public.visible_event_version(event_id, version));

create or replace function public.available_classes() returns table (
 id uuid,title text,topic text,summary text,format text,starts_at timestamptz,fee numeric,currency text,capacity int,status text,instructions text,session_url text,revision int,full_class boolean
) language sql stable security definer set search_path='' as $$
 select c.id,c.title,c.topic,c.summary,c.format,c.starts_at,c.fee,c.currency,c.capacity,c.status,
 case when e.status in ('pending','rejected') then c.instructions end,
 case when e.status='confirmed' and c.status in ('open','closed') and (c.format='recorded' or c.starts_at<=now()) then c.session_url end,c.revision,
 coalesce(c.capacity <= (select count(*) from public.enrollments r where r.class_id=c.id and r.status not in ('cancelled','waitlisted','refunded')),false)
 from public.masterclasses c left join public.enrollments e on e.class_id=c.id and e.member_id=auth.uid() and (select private.is_active_member(auth.uid()))
 where c.status='open' or e.id is not null
 order by c.starts_at nulls last,c.created_at desc
$$;

create or replace function public.my_email_updates(p_enabled boolean default null) returns boolean
language plpgsql security definer set search_path='' as $$
declare address text;
begin
 select lower(u.email) into address from auth.users u
 where u.id=auth.uid() and private.is_active_member(u.id);
 if address is null then raise exception 'Verified email required'; end if;
 if p_enabled then
   insert into public.newsletter_subscribers(email,source) values(address,'account')
   on conflict(email) do update set status='subscribed',source='account',unsubscribed_at=null,unsubscribe_token=gen_random_uuid()
   where newsletter_subscribers.status='unsubscribed';
 elsif p_enabled=false then
   update public.newsletter_subscribers set status='unsubscribed',unsubscribed_at=now() where email=address and status='subscribed';
 end if;
 return exists(select from public.newsletter_subscribers where email=address and status='subscribed');
end $$;

create or replace function public.verified_member_form(p_member uuid,p_action text,p_fields jsonb)
returns text language plpgsql security definer set search_path='' as $$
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
 when 'book_event_pass' then result:=public.book_event_pass((p_fields->>'p_event')::uuid,(p_fields->>'p_tier')::uuid,(p_fields->>'p_price')::numeric,p_fields->>'p_reference',p_fields->>'p_method')::text;
 when 'my_email_updates' then result:=public.my_email_updates((p_fields->>'p_enabled')::boolean)::text;
 else raise exception 'Invalid action';
 end case;
 perform set_config('request.jwt.claim.sub',coalesce(prior,''),true);
 return result;
end $$;

create or replace function public.reserve_checkout(p_member uuid,p_event uuid,p_tier uuid,p_price numeric,p_mode text)
returns uuid language plpgsql security definer set search_path='' as $$
declare e public.events; tier jsonb; buyer text; cost numeric; code uuid;
begin
 select u.email into buyer from auth.users u
 where u.id=p_member and private.is_active_member(u.id);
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
