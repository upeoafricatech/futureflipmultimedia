-- The existing videos_select_public policy still excludes drafts and trash.
grant select(title,url,provider,deleted_at,published_at) on public.videos to anon;
create policy anonymous_youtube_only on public.videos as restrictive for select to anon using (provider='youtube');
