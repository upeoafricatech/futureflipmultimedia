-- Console-curated releases. Audio stays with Audiomack.
create table public.music_releases (
  id uuid primary key default gen_random_uuid(),
  title text not null check (length(btrim(title)) between 1 and 180),
  artist text not null check (length(btrim(artist)) between 1 and 120),
  url text not null unique check (url ~ '^https://audiomack[.]com/[a-zA-Z0-9_-]+/(song|album)/[a-zA-Z0-9_-]+$'),
  cover_path text,
  description text,
  programme text,
  season text,
  featured boolean not null default false,
  sort_order integer not null default 0,
  published_at timestamptz,
  deleted_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create trigger music_updated_at before update on public.music_releases
  for each row execute function public.set_updated_at();
alter table public.music_releases enable row level security;
revoke all on public.music_releases from public, anon, authenticated;
grant select,insert,update,delete on public.music_releases to authenticated;
create policy music_visible on public.music_releases for select to authenticated
  using (public.is_staff() or (public.is_active_member() and deleted_at is null and published_at <= now()));
create policy music_edit on public.music_releases for all to authenticated
  using (public.can_edit()) with check (public.can_edit());

insert into public.music_releases(title,artist,url,programme) values
  ('Na So We Dae','Rap Rampage ARMY','https://audiomack.com/raprampagearmy/album/na-so-we-dae','Rap Rampage'),
  ('1961 (Part 2)','Ray Boy Blu','https://audiomack.com/ray-boy-blu-official/song/1961-part-2','Rap Rampage');

-- Only references. Resolve against the visible catalogue on every visit.
create table public.member_media (
  member_id uuid not null references auth.users(id) on delete cascade,
  media_key text not null check (media_key ~ '^(youtube:[a-zA-Z0-9_-]{11}|vimeo:[0-9]{1,20}|(file|music):[0-9a-f-]{36})$'),
  saved boolean not null default false,
  opened_at timestamptz,
  updated_at timestamptz not null default now(),
  primary key (member_id,media_key)
);
create trigger member_media_updated_at before update on public.member_media
  for each row execute function public.set_updated_at();
alter table public.member_media enable row level security;
revoke all on public.member_media from public, anon, authenticated;
grant select,insert,update,delete on public.member_media to authenticated;
create policy own_media on public.member_media for all to authenticated
  using (member_id = (select auth.uid()) and (select public.is_active_member()))
  with check (member_id = (select auth.uid()) and (select public.is_active_member()));
