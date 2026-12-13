alter table public.events
  add column action_url text,
  add column cancelled boolean not null default false;

alter policy events_select_public on public.events using (
  (published_at <= now() and deleted_at is null) or public.is_staff()
);
alter policy ticket_types_select_public on public.ticket_types using (
  exists(select 1 from public.events e where e.id=event_id and
  ((e.published_at<=now() and e.deleted_at is null and not e.cancelled) or public.is_staff()))
);
grant select (id,slug,title,category,summary,body,cover_path,gallery,speakers,agenda,
  mode,venue,starts_at,ends_at,registration_closes_at,action_url,cancelled,
  published_at,deleted_at,updated_at,meta_title,meta_description) on public.events to anon;
create index events_visible_start on public.events(starts_at) where published_at is not null and deleted_at is null;

-- Each member acknowledges the specific version they saw. Changes become unread again.
create table public.event_reads (
  member_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  event_id uuid not null references public.events(id) on delete cascade,
  version timestamptz not null,
  primary key(member_id,event_id)
);
alter table public.event_reads enable row level security;
revoke all on public.event_reads from public, anon, authenticated;
grant select,insert,update on public.event_reads to authenticated;
create policy own_reads on public.event_reads for select to authenticated using(member_id=(select auth.uid()));
create policy own_insert on public.event_reads for insert to authenticated with check (
 member_id=(select auth.uid()) and exists(select 1 from public.events e where e.id=event_id and e.updated_at=version and e.published_at<=now() and e.deleted_at is null)
);
create policy own_update on public.event_reads for update to authenticated using(member_id=(select auth.uid())) with check (
 member_id=(select auth.uid()) and exists(select 1 from public.events e where e.id=event_id and e.updated_at=version and e.published_at<=now() and e.deleted_at is null)
);
