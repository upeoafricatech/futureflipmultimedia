-- Member history is independent of the public roster. Staff reports are scoped to one round.
create function public.voting_activity(p_round uuid default null, p_offset integer default 0)
returns jsonb language plpgsql stable security definer set search_path='' as $$
begin
  if auth.uid() is null or (case when p_round is null then public.is_active_member()
      else public.can_edit() end) is not true then
    raise exception 'Access denied' using errcode='42501';
  end if;
  return (select coalesce(jsonb_agg(item),'[]'::jsonb) from (
    select jsonb_build_object(
      'id',v.id,'round_id',v.round_id,'contestant_id',v.contestant_id,
      'artist',case when c.consent and c.published then c.stage_name else 'Withdrawn contestant' end,
      'title',r.title,'show_slug',r.show_slug,'season_id',r.season_id,'season_label',r.season_label,
      'created_at',v.created_at,'status',v.status,'method',v.method,
      'guest',exists(select from private.guests g where g.id=v.voter_id),
      'currency',coalesce(cp.currency,r.currency),'fee',r.fee,'code',cp.code,
      'paid_minor',case when v.status='counted' and cp.status='paid'
        and not exists(select from private.hosted_checkouts h where h.kind='vote'
          and h.source_id=v.id and h.mode='sandbox')
        then cp.amount_minor else 0 end
    ) as item
    from public.votes v join public.voting_rounds r on r.id=v.round_id
    join public.contestants c on c.id=v.contestant_id
    left join private.customer_payments cp on cp.kind='vote' and cp.source_id=v.id and cp.owner_id=v.voter_id
    where case when p_round is null then v.voter_id=auth.uid() else v.round_id=p_round end
    order by v.created_at desc,v.id limit 500 offset greatest(p_offset,0)
  ) records);
end $$;

-- Existing log_staff_change trigger records the reviewer, time and status transition.
create function public.correct_free_vote(p_id uuid,p_count boolean)
returns void language plpgsql security definer set search_path='' as $$
declare r public.voting_rounds;
begin
  if public.is_owner() is not true or auth.uid() is null then
    raise exception 'Owner required' using errcode='42501';
  end if;
  select * into r from public.voting_rounds where id=(select round_id from public.votes where id=p_id) for update;
  if not found or p_count is null or r.fee<>0 or not r.published or r.show_results or r.closes_at>clock_timestamp() then
    raise exception 'Only closed free rounds awaiting results can be corrected.';
  end if;
  update public.votes set status=case when p_count then 'counted' else 'rejected' end,
    reviewed_by=auth.uid(),reviewed_at=now()
    where id=p_id and round_id=r.id and method is null and reference is null
      and status=case when p_count then 'rejected' else 'counted' end;
  if not found then raise exception 'Vote changed. Refresh before continuing.'; end if;
  update public.voting_rounds set revision=revision+1 where id=r.id;
end $$;

revoke all on function public.voting_activity(uuid,integer),public.correct_free_vote(uuid,boolean) from public,anon;
grant execute on function public.voting_activity(uuid,integer),public.correct_free_vote(uuid,boolean) to authenticated;
