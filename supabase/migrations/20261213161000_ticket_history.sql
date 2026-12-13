-- Preserve the last published event details on each member's booking.
alter table public.event_passes
  add column event_title text,
  add column event_start timestamptz,
  add column event_end timestamptz,
  add column event_venue text,
  add column event_cover text,
  add column event_cancelled boolean not null default false;

update public.event_passes p set
 event_title=e.title,event_start=e.starts_at,event_end=e.ends_at,
 event_venue=e.venue,event_cover=e.cover_path,event_cancelled=e.cancelled
from public.events e where e.id=p.event_id;

alter table public.event_passes alter column event_title set not null, alter column event_start set not null;

create function public.fill_ticket_event() returns trigger
language plpgsql security definer set search_path='' as $$
begin
 if tg_table_name='event_passes' then
  select e.title,e.starts_at,e.ends_at,e.venue,e.cover_path,e.cancelled
    into new.event_title,new.event_start,new.event_end,new.event_venue,new.event_cover,new.event_cancelled
    from public.events e where e.id=new.event_id;
 else
  update public.event_passes set event_title=new.title,event_start=new.starts_at,event_end=new.ends_at,
   event_venue=new.venue,event_cover=new.cover_path,event_cancelled=new.cancelled where event_id=new.id;
 end if;
 return new;
end $$;
revoke all on function public.fill_ticket_event() from public,anon,authenticated;
create trigger ticket_event_on_booking before insert on public.event_passes
 for each row execute function public.fill_ticket_event();
create trigger ticket_event_on_public_edit after update of title,starts_at,ends_at,venue,cover_path,cancelled,published_at,deleted_at on public.events
 for each row when(new.published_at<=now() and new.deleted_at is null) execute function public.fill_ticket_event();

-- Undated end times expire at the start of the next day in Freetown.
create function public.check_ticket_expiry() returns trigger
language plpgsql set search_path='' as $$
begin
 if coalesce(new.event_end,((new.event_start at time zone 'Africa/Freetown')::date+1)::timestamp at time zone 'Africa/Freetown') <= now()
 then raise exception 'closed'; end if;
 return new;
end $$;
revoke all on function public.check_ticket_expiry() from public,anon,authenticated;
create trigger ticket_expiry before update of state on public.event_passes
 for each row when(new.state='used') execute function public.check_ticket_expiry();
