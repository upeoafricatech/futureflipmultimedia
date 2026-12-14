-- Keep the existing authoring rows and enrolment IDs. The trigger builds the
-- ordered syllabus atomically with each edit, including older console clients.
alter table public.masterclasses add column course_details jsonb not null default '{}'
 check(jsonb_typeof(course_details)='object');

create table private.course_lessons (
 class_id uuid not null references public.masterclasses on delete cascade,
 lesson_id uuid not null,
 version_id uuid not null default gen_random_uuid(),
 position int not null,
 title text not null, video_id text not null check(video_id ~ '^[A-Za-z0-9_-]{11}$'),
 section text not null, notes text not null, objective text not null, captions text not null,
 required boolean not null,
 primary key(class_id,lesson_id),unique(version_id)
);
create table private.learning_records (
 enrollment_id uuid primary key references public.enrollments on delete cascade,
 required_ids uuid[] not null, earned_at timestamptz
);
create table private.lesson_progress (
 enrollment_id uuid not null references public.enrollments on delete cascade,
 version_id uuid not null, lesson_title text not null,
 seconds int not null check(seconds between 0 and 86400),
 furthest int not null check(furthest>=seconds),
 updated_at timestamptz not null default clock_timestamp(),
 completed_at timestamptz, completion text check(completion in ('manual','ended')),
 primary key(enrollment_id,version_id)
);
alter table private.course_lessons enable row level security;
alter table private.learning_records enable row level security;
alter table private.lesson_progress enable row level security;
create policy course_internal on private.course_lessons for all using(false) with check(false);
create policy records_internal on private.learning_records for all using(false) with check(false);
create policy progress_internal on private.lesson_progress for all using(false) with check(false);
revoke all on private.course_lessons,private.learning_records,private.lesson_progress from public,anon,authenticated;

create function private.sync_course() returns trigger
language plpgsql security definer set search_path='' as $$
declare
 intro jsonb:=coalesce(new.course_details->'intro','{}');
 lessons jsonb:=new.modules;
 video text; item jsonb; k uuid; seen uuid[]:='{}'; idx int:=0;
begin
 if new.format='recorded' then
  video:=substring(new.session_url from '(?:youtu\.be/|[?&]v=|/embed/|/shorts/|/live/)([a-zA-Z0-9_-]{11})(?:[?&#]|$)');
  if video is not null then
   lessons:=jsonb_build_array(intro||jsonb_build_object('videoId',video,'title',coalesce(nullif(trim(intro->>'title'),''),new.title),'required',true))||lessons;
  end if;
 end if;
 for item in select value from jsonb_array_elements(lessons) loop
  idx:=idx+1;
  if nullif(trim(item->>'title'),'') is null or coalesce(item->>'videoId','') !~ '^[a-zA-Z0-9_-]{11}$' then
   continue; -- Preserve the original source for repair of malformed legacy rows.
  end if;
  k:=coalesce((item->>'id')::uuid, md5(new.id::text||':'||(item->>'videoId'))::uuid);
  if k=any(seen) and item->>'id' is null then
   k:=md5(new.id::text||':'||(item->>'videoId')||':'||idx::text)::uuid;
  end if;
  if k=any(seen) then raise exception 'Duplicate lesson ID';end if;
  seen:=array_append(seen,k);
  insert into private.course_lessons as l(class_id,lesson_id,position,title,video_id,section,notes,objective,captions,required)
  values(new.id,k,idx,item->>'title',item->>'videoId',coalesce(item->>'section',''),coalesce(item->>'notes',''),
   coalesce(item->>'objective',''),coalesce(item->>'captions',''),coalesce((item->>'required')::boolean,true))
  on conflict(class_id,lesson_id) do update set
   version_id=case when l.video_id=excluded.video_id then l.version_id else gen_random_uuid() end,
   video_id=excluded.video_id,position=excluded.position,title=excluded.title,section=excluded.section,
   objective=excluded.objective,notes=excluded.notes,captions=excluded.captions,required=excluded.required;
 end loop;
 delete from private.course_lessons where class_id=new.id and not (lesson_id=any(seen));
 return new;
end $$;
create trigger sync_course after insert or update of modules,session_url,format,course_details,title
 on public.masterclasses for each row execute function private.sync_course();

-- Backfill through the same function without changing prices, statuses or revisions.
-- Avoid updating existing draft rows subject to guard_class by using a temporary
-- source with the same columns and no side effects on the catalogue.
create temporary table learning_backfill (like public.masterclasses);
create trigger sync_backfill after insert on learning_backfill for each row execute function private.sync_course();
insert into learning_backfill select * from public.masterclasses;
drop table learning_backfill;

create function private.pin_lessons() returns trigger language plpgsql security definer set search_path='' as $$
begin
 insert into private.learning_records(enrollment_id,required_ids)
 values(new.id,array(select lesson_id from private.course_lessons where class_id=new.class_id and required))
 on conflict do nothing;
 return new;
end $$;
create trigger pin_course after insert or update of status on public.enrollments
 for each row when(new.status='confirmed') execute function private.pin_lessons();
insert into private.learning_records(enrollment_id,required_ids)
 select e.id,array(select lesson_id from private.course_lessons where class_id=e.class_id and required)
 from public.enrollments e where e.status='confirmed';

-- Active members can see a syllabus before enrolling, never video IDs or notes.
create function public.learning_dashboard() returns jsonb
language sql stable security definer set search_path='' as $$
 select coalesce(jsonb_agg(jsonb_build_object(
 'id',c.id,'teacher',coalesce(c.course_details->>'teacher',''),'level',coalesce(c.course_details->>'level',''),
 'outcomes',coalesce(c.course_details->>'outcomes',''),'prerequisites',coalesce(c.course_details->>'prerequisites',''),
 'cover',coalesce(c.course_details->>'cover',''),'alt',coalesce(c.course_details->>'alt',''),
 'earned',r.earned_at,
 'lessons',coalesce((select jsonb_agg(jsonb_build_object('id',l.lesson_id,'title',l.title,'section',l.section,
 'required',case when r.enrollment_id is null or not exists(select from private.course_lessons pinned where pinned.class_id=c.id and pinned.lesson_id=any(r.required_ids)) then l.required else l.lesson_id=any(r.required_ids) end,
 'version',l.version_id,'completed',p.completed_at,'updated',p.updated_at,'seconds',coalesce(p.seconds,0),
 'videoId',case when a.allowed then l.video_id end,
 'notes',case when a.allowed then l.notes end,'objective',case when a.allowed then l.objective end,
 'captions',case when a.allowed then l.captions end) order by l.position)
 from private.course_lessons l left join private.lesson_progress p on p.version_id=l.version_id and p.enrollment_id=e.id
 where l.class_id=c.id),'[]'),
 'past',coalesce((select jsonb_agg(jsonb_build_object('title',p.lesson_title,'completed',p.completed_at) order by p.completed_at desc)
 from private.lesson_progress p where p.enrollment_id=e.id and p.completed_at is not null
 and not exists(select from private.course_lessons l where l.version_id=p.version_id)),'[]')
 )), '[]')
 from public.masterclasses c left join public.enrollments e on e.class_id=c.id and e.member_id=auth.uid()
 left join private.learning_records r on r.enrollment_id=e.id
 cross join lateral (select e.status='confirmed' and c.status in ('open','closed') as allowed) a
 where (select private.is_active_member(auth.uid())) and (c.status='open' or e.id is not null)
$$;

create function public.save_lesson_progress(p_class uuid,p_version uuid,p_seconds int,p_completion text,p_previous timestamptz)
returns jsonb language plpgsql security definer set search_path='' as $$
declare e public.enrollments; l private.course_lessons; saved private.lesson_progress; earned timestamptz;
begin
 if not private.is_active_member(auth.uid()) or p_seconds is null or p_seconds not between 0 and 86400
 or coalesce(p_completion,'') not in ('','manual','ended') then raise exception 'Access denied';end if;
 perform 1 from public.masterclasses where id=p_class and status in ('open','closed') for share;
 if not found then raise exception 'Class unavailable';end if;
 select * into e from public.enrollments where class_id=p_class and member_id=auth.uid() and status='confirmed' for update;
 if not found then raise exception 'Enrolment required';end if;
 select * into l from private.course_lessons where class_id=p_class and version_id=p_version;
 if not found then raise exception 'Lesson changed';end if;
 insert into private.lesson_progress as p(enrollment_id,version_id,lesson_title,seconds,furthest,completed_at,completion)
 values(e.id,l.version_id,l.title,p_seconds,p_seconds,case when nullif(p_completion,'') is not null then now() end,nullif(p_completion,''))
 on conflict(enrollment_id,version_id) do update set
  seconds=case when p.updated_at=p_previous then excluded.seconds else p.seconds end,
  furthest=greatest(p.furthest,excluded.seconds),
  completed_at=coalesce(p.completed_at,excluded.completed_at),completion=coalesce(p.completion,excluded.completion),
  updated_at=clock_timestamp()
 where p.updated_at=p_previous or (excluded.completed_at is not null and p.completed_at is null)
 returning * into saved;
 if not found then
  -- A lost acknowledgement may cause the same end event to be retried.
  select * into saved from private.lesson_progress p where p.enrollment_id=e.id and p.version_id=p_version
   and p.completed_at is not null and nullif(p_completion,'') is not null;
  if not found then raise exception 'Progress changed in another tab';end if;
 end if;
 update private.learning_records r set earned_at=coalesce(r.earned_at,now())
 where r.enrollment_id=e.id and exists(select from public.masterclasses c where c.id=p_class and c.format='recorded') and not exists(
  select from private.course_lessons cl where cl.class_id=p_class
  and (case when not exists(select from private.course_lessons pinned where pinned.class_id=p_class and pinned.lesson_id=any(r.required_ids)) then cl.required else cl.lesson_id=any(r.required_ids) end)
  and not exists(select from private.lesson_progress p where p.enrollment_id=e.id and p.version_id=cl.version_id and p.completed_at is not null)
 ) and exists(select from private.course_lessons cl where cl.class_id=p_class and
 (case when not exists(select from private.course_lessons pinned where pinned.class_id=p_class and pinned.lesson_id=any(r.required_ids)) then cl.required else cl.lesson_id=any(r.required_ids) end))
 returning earned_at into earned;
 return jsonb_build_object('seconds',saved.seconds,'updated',saved.updated_at,'completed',saved.completed_at,'earned',earned);
end $$;
revoke all on function private.sync_course(),private.pin_lessons(),public.learning_dashboard(),
 public.save_lesson_progress(uuid,uuid,int,text,timestamptz) from public,anon,authenticated;
grant execute on function public.learning_dashboard(),public.save_lesson_progress(uuid,uuid,int,text,timestamptz) to authenticated;
