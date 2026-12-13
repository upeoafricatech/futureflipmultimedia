-- Existing staff retain access. Review legacy assignments before cutover.
alter table public.console_profiles drop constraint console_profiles_role_check,
  add constraint console_profiles_role_check check (role in ('pending','owner','editor','sales')),
  alter column role set default 'pending';

create or replace function public.register_console_staff() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if new.raw_user_meta_data->>'console_signup' = 'true' then
    if tg_op = 'INSERT' and not public.staff_domain(new.email) then
      raise exception 'Staff domain required';
    end if;
    if new.email_confirmed_at is not null and public.staff_domain(new.email) then
      insert into public.console_profiles(id,email,full_name,role)
      values (new.id,lower(new.email),left(coalesce(new.raw_user_meta_data->>'full_name',split_part(new.email,'@',1)),80),'pending')
      on conflict do nothing;
    end if;
  end if;
  return new;
end;
$$;

create or replace function public.staff_role() returns text
language sql stable security definer set search_path = '' as $$
  select c.role from public.console_profiles c
  join auth.users u on u.id = c.id
  join public.profiles m on m.id = c.id
  where c.id = auth.uid() and c.role in ('owner','editor','sales')
    and u.email_confirmed_at is not null and m.suspended_at is null
    and lower(u.email) = lower(c.email) and public.staff_domain(u.email);
$$;

-- RLS already requires verified staff. Also remove the original public policy.
drop policy if exists settings_select_public on public.console_settings;
create policy settings_select_staff on public.console_settings for select to authenticated
  using ((select public.is_staff()));
revoke all on public.console_settings from public, anon;
