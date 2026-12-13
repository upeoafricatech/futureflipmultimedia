-- Only expose aggregate audience data. Staff do not need access to auth.users.
create function public.console_activity()
returns jsonb language plpgsql stable security definer set search_path = ''
as $$
declare
  today date := (now() at time zone 'Africa/Freetown')::date;
  first_day timestamptz := (today - 29)::timestamp at time zone 'Africa/Freetown';
begin
  if not public.is_staff() then
    raise exception 'Staff access required' using errcode = '42501';
  end if;

  return (
    with members as (
      select u.email_confirmed_at as confirmed, p.suspended_at
      from public.profiles p join auth.users u on p.id = u.id
      where u.deleted_at is null and not exists (
        select 1 from public.console_profiles c where c.id = p.id
      )
    ), activity as (
      select (confirmed at time zone 'Africa/Freetown')::date as day, count(*) signups, 0 enquiries, 0 tickets
        from members where confirmed >= first_day group by 1
      union all
      select (created_at at time zone 'Africa/Freetown')::date, 0, count(*), 0
        from public.leads where created_at >= first_day group by 1
      union all
      select (created_at at time zone 'Africa/Freetown')::date, 0, 0, sum(quantity)
        from public.orders where created_at >= first_day and kind = 'ticket' and status = 'paid' group by 1
    ), days as (
      select today - i as day, coalesce(sum(signups),0) as signups,
        coalesce(sum(enquiries),0) as enquiries, coalesce(sum(tickets),0) as tickets
      from generate_series(0,29) i left join activity a on a.day = today - i group by i
    )
    select jsonb_build_object(
      'active', count(*) filter (where confirmed is not null and suspended_at is null),
      'pending', count(*) filter (where confirmed is null and suspended_at is null),
      'suspended', count(*) filter (where suspended_at is not null),
      'subscribers', (select count(*) from public.newsletter_subscribers where status = 'subscribed'),
      'series', (select jsonb_agg(to_jsonb(d) order by d.day) from days d)
    ) from members
  );
end;
$$;
revoke all on function public.console_activity() from public, anon;
grant execute on function public.console_activity() to authenticated;
