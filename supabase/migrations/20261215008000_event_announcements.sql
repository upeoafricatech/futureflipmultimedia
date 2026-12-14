-- An announced event has no calendar instant until the organiser confirms it.
alter table public.events
  alter column starts_at drop not null,
  add constraint event_announcement_without_admission check (
    starts_at is not null or (
      ends_at is null and registration_closes_at is null and not ticket_demo
      and ticket_tiers = '[]'::jsonb and cardinality(ticket_methods) = 0
    )
  );

-- Preserve historic passes even when an organiser unpublishes the event.
create function private.require_event_schedule() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if tg_table_name = 'ticket_types' then
    perform 1 from public.events where id = new.event_id and starts_at is not null for update;
    if not found then raise exception 'Set an event date before adding tickets'; end if;
  elsif exists(select 1 from public.event_passes where event_id = new.id)
    or exists(select 1 from public.ticket_types where event_id = new.id)
    or exists(select 1 from public.orders where event_id = new.id) then
    raise exception 'Events with tickets require a confirmed date';
  end if;
  return new;
end $$;
revoke all on function private.require_event_schedule() from public, anon, authenticated;
create trigger event_keep_ticket_date before update of starts_at on public.events
  for each row when (new.starts_at is null and old.starts_at is not null)
  execute function private.require_event_schedule();
create trigger event_date_before_ticket_type before insert or update of event_id on public.ticket_types
  for each row execute function private.require_event_schedule();
