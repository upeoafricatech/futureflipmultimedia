-- Aggregate only. Preserve the existing 30-day console_activity response for older clients.
create function public.operational_report()
returns jsonb language plpgsql stable security definer set search_path='' as $$
declare
 today date := (now() at time zone 'Africa/Freetown')::date;
 since_time timestamptz := (today - 59)::timestamp at time zone 'Africa/Freetown';
 editor boolean := public.can_edit();
begin
 if public.is_staff() is not true then raise insufficient_privilege;end if;
 return (
 with members as (
   select u.email_confirmed_at confirmed,p.suspended_at
   from public.profiles p join auth.users u on u.id=p.id
   where u.deleted_at is null and not exists(select from public.console_profiles c where c.id=p.id)
 ), passes as (
   select issued_at,checked_at,guest_id from public.event_passes
   where not demo and voided_at is null and state in ('issued','used')
   and (issued_at>=since_time or checked_at>=since_time)
 ), activity(stamp,metric) as (
   select confirmed,'signups' from members where confirmed>=since_time
   union all select created_at,'enquiries' from public.leads where created_at>=since_time
   union all select issued_at,'tickets' from passes where issued_at>=since_time
   union all select issued_at,'guestTickets' from passes where guest_id is not null and issued_at>=since_time
   union all select checked_at,'admissions' from passes where checked_at>=since_time
   union all select created_at,'votes' from public.votes v where editor and v.created_at>=since_time and status='counted'
     and not exists(select from private.hosted_checkouts h where h.kind='vote' and h.source_id=v.id and h.mode='sandbox')
   union all select created_at,'enrolments' from public.enrollments e where editor and e.created_at>=since_time and status='confirmed'
     and not exists(select from private.hosted_checkouts h where h.kind='class' and h.source_id=e.id and h.mode='sandbox')
   union all select earned_at,'completions' from private.learning_records where editor and earned_at>=since_time
   union all select submitted,'applications' from public.audition_entries where editor and submitted>=since_time and status<>'withdrawn'
 ), totals as (
   select (stamp at time zone 'Africa/Freetown')::date as day,metric,count(*) n
   from activity where stamp<=now() group by 1,2
 ), days as (
   select today-i as day,jsonb_build_object('day',today-i)||coalesce(jsonb_object_agg(metric,n) filter(where metric is not null),'{}') item
   from generate_series(0,59) i left join totals t on t.day=today-i group by i
 )
 select jsonb_build_object(
   'active',count(*) filter(where confirmed is not null and suspended_at is null),
   'pending',count(*) filter(where confirmed is null and suspended_at is null),
   'suspended',count(*) filter(where suspended_at is not null),
   'subscribers',(select count(*) from public.newsletter_subscribers where status='subscribed'),
   'series',(select jsonb_agg(item order by day) from days),
   'queues',case when editor then jsonb_build_object(
     'auditions',(select count(*) from public.audition_entries where status='submitted'),
     'certificates',(select count(*) from private.learning_records l join public.enrollments e on e.id=l.enrollment_id
      where l.earned_at is not null and e.status='confirmed' and not exists(select from public.certificates c where c.id=e.id)),
     'results',(select count(*) from public.voting_rounds where published and closes_at<=now() and not show_results)
   ) end
 ) from members);
end $$;
revoke all on function public.operational_report() from public,anon;
grant execute on function public.operational_report() to authenticated;
