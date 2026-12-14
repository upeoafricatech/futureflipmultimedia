-- Derive current notices from enrolment and release state. Only acknowledgements persist.
create table private.learning_reads (
 member_id uuid references auth.users on delete cascade,
 notice text not null,
 read_at timestamptz not null default now(),
 primary key(member_id,notice)
);
alter table private.learning_reads enable row level security;
create policy internal_reads on private.learning_reads for all using(false) with check(false);
revoke all on private.learning_reads from public,anon,authenticated;

create function public.learning_updates() returns jsonb language sql stable security definer set search_path='' as $$
 with mine as (
 select e.id,e.status,e.created_at,e.reviewed_at,c.id as course,c.title
 from public.enrollments e join public.masterclasses c on c.id=e.class_id
 where e.member_id=auth.uid() and public.is_active_member() and c.status in ('open','closed')
 ), notices as (
 select e.id,e.course,e.title, e.status as kind,coalesce(e.reviewed_at,e.created_at) as stamp,null::timestamptz as starts from mine e
 union all
 select m.id,e.course,m.label,'resource',m.created_at,null from mine e join private.class_materials m on m.class_id=e.course
 where e.status='confirmed' and m.retired_at is null and (m.lesson_version is null or exists(select from private.course_lessons l where l.class_id=e.course and l.version_id=m.lesson_version))
 union all
 select s.id,e.course,case when s.primary_slot then e.title else s.title end,
 case when s.cancelled_at is not null then 'cancelled_session'
 when s.opened_at is not null and s.starts_at<=now() then 'live'
 when s.starts_at<=now()+interval '1 hour' then 'soon' else 'scheduled' end,
 coalesce(s.cancelled_at, case when s.opened_at is not null and s.starts_at<=now() then greatest(s.opened_at,s.starts_at) when s.starts_at<=now()+interval '1 hour' then s.starts_at-interval '1 hour' else s.starts_at end),s.starts_at
 from mine e join private.live_classes s on s.class_id=e.course
 where e.status='confirmed' and s.stopped_at is null and s.ends_at>now()
 ), keyed as (
 select *,md5(id::text||kind||extract(epoch from stamp)::text) as key from notices
 )
 select coalesce(jsonb_agg(jsonb_build_object('id',key,'course',course,'title',title,'kind',kind,'stamp',stamp,'starts',starts,'unread',r.notice is null)
 order by (kind='live') desc,(kind='soon') desc,stamp desc,key),'[]')
 from keyed left join private.learning_reads r on r.member_id=auth.uid() and r.notice=key
$$;
create function public.read_learning_update(p_notice text) returns boolean language plpgsql security definer set search_path='' as $$
begin
 if not exists(select from jsonb_array_elements(public.learning_updates()) n where n->>'id'=p_notice) then return false;end if;
 insert into private.learning_reads(member_id,notice) values(auth.uid(),p_notice) on conflict do nothing;
 return true;
end $$;

create function public.learning_report() returns jsonb language sql stable security definer set search_path='' as $$
 select case when public.can_edit() then coalesce(jsonb_agg(to_jsonb(t)),'[]') else null end from (
 select e.class_id, count(*) as confirmed,
 count(*) filter(where r.earned_at is not null or exists(select from private.lesson_progress p where p.enrollment_id=e.id and (p.furthest>0 or p.completed_at is not null))) as started,
 count(r.earned_at) as completed,
 count(*) filter(where exists(select from private.live_learners a join private.live_classes s on s.id=a.session_id
 where s.class_id=e.class_id and a.member_id=e.member_id and a.attended<>'{}'::int8multirange)) as attended
 from public.enrollments e left join private.learning_records r on r.enrollment_id=e.id
 where public.can_edit() and e.status='confirmed' group by e.class_id
 ) t
$$;
revoke all on function public.learning_updates(),public.read_learning_update(text),public.learning_report() from public,anon,authenticated;
grant execute on function public.learning_updates(),public.read_learning_update(text),public.learning_report() to authenticated;
