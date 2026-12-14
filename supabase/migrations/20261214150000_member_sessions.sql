-- Only expose session metadata for the active member. Never return tokens.
create or replace function public.is_active_member() returns boolean
language sql stable security definer set search_path = '' as $$
  select private.is_active_member(auth.uid()) and (
    -- SQL fixtures and non-session JWTs have no session claim.
    (auth.jwt()->>'session_id') is null or exists (
      select 1 from auth.sessions s where s.user_id=auth.uid()
        and s.id=(auth.jwt()->>'session_id')::uuid
        and (s.not_after is null or s.not_after>now())
    )
  );
$$;

create function public.member_sessions()
returns table(session_id uuid, device text, last_active timestamptz, current_device boolean)
language sql stable security definer set search_path = '' as $$
  select s.id, left(coalesce(s.user_agent,''),512),
    coalesce(s.refreshed_at,s.created_at), s.id=(auth.jwt()->>'session_id')::uuid
  from auth.sessions s
  where s.user_id=auth.uid() and public.is_active_member()
    and auth.jwt()->>'session_id' is not null
    and (s.not_after is null or s.not_after>now())
  order by 4 desc,3 desc;
$$;

create function public.revoke_member_session(p_session uuid) returns boolean
language plpgsql security definer set search_path = '' as $$
begin
  if not public.is_active_member() then return false; end if;
  delete from auth.sessions where user_id=auth.uid() and id=p_session
    and id<>(auth.jwt()->>'session_id')::uuid;
  return found;
end;
$$;
revoke all on function public.member_sessions(), public.revoke_member_session(uuid) from public, anon, authenticated;
grant execute on function public.member_sessions(), public.revoke_member_session(uuid) to authenticated;
