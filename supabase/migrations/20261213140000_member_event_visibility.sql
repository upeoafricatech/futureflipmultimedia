-- Members may acknowledge a public version without gaining access to staff-only event records.
create function public.visible_event_version(p_id uuid,p_version timestamptz)
returns boolean language sql stable security definer set search_path='' as $$
 select exists(select 1 from public.events where id=p_id and updated_at=p_version and deleted_at is null and published_at<=now());
$$;
revoke all on function public.visible_event_version(uuid,timestamptz) from public, anon;
grant execute on function public.visible_event_version(uuid,timestamptz) to authenticated;
alter policy own_insert on public.event_reads with check (member_id=(select auth.uid()) and public.visible_event_version(event_id,version));
alter policy own_update on public.event_reads with check (member_id=(select auth.uid()) and public.visible_event_version(event_id,version));
