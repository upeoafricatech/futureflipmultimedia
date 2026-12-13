create function public.block_demo_checkin() returns trigger
language plpgsql set search_path='' as $$
begin
 raise exception 'preview_only';
end $$;
revoke all on function public.block_demo_checkin() from public, anon, authenticated;
create trigger block_demo_checkin before update of state on public.event_passes
 for each row when(old.demo and new.state='used') execute function public.block_demo_checkin();
