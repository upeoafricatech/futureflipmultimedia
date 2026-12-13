create table public.youtube_slots (
  slot text primary key check (slot in ('live','featured')),
  video_id text not null check (video_id ~ '^[A-Za-z0-9_-]{11}$'),
  title text not null check (char_length(trim(title)) between 1 and 200),
  ends_at timestamptz,
  constraint live_requires_expiry check ((slot = 'live') = (ends_at is not null))
);
alter table public.youtube_slots enable row level security;
revoke all on public.youtube_slots from anon, authenticated;
grant select on public.youtube_slots to anon, authenticated;
grant insert,update,delete on public.youtube_slots to authenticated;
create policy visible_slots on public.youtube_slots for select to anon, authenticated
  using (ends_at is null or ends_at > now());
create policy manage_slots on public.youtube_slots for all to authenticated
  using ((select public.can_edit())) with check ((select public.can_edit()));
