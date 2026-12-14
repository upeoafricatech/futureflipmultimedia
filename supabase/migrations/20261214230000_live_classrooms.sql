-- No room URLs, credentials, chat, transcripts or recordings.
create table private.live_classes (
 id uuid primary key default gen_random_uuid(),
 class_id uuid not null references public.masterclasses on delete cascade,
 host_id uuid references auth.users on delete set null,
 title text not null check(length(trim(title)) between 1 and 150),
 starts_at timestamptz not null, ends_at timestamptz not null,
 opened_at timestamptz, stopped_at timestamptz, cancelled_at timestamptz,
 primary_slot boolean not null default false, last_sync timestamptz,
 check(ends_at between starts_at + interval '5 minutes' and starts_at + interval '4 hours')
);
create index live_schedule on private.live_classes(class_id,starts_at);
create unique index primary_session on private.live_classes(class_id) where primary_slot and cancelled_at is null;
create table private.live_learners (
 session_id uuid not null references private.live_classes on delete cascade,
 member_id uuid not null references auth.users on delete cascade,
 participant uuid unique not null default gen_random_uuid(),
 attended int8multirange not null default '{}',
 primary key(session_id,member_id)
);
alter table private.live_classes enable row level security;
alter table private.live_learners enable row level security;
create policy live_internal on private.live_classes for all using(false) with check(false);
create policy attendance_internal on private.live_learners for all using(false) with check(false);
revoke all on private.live_classes,private.live_learners from public,anon,authenticated;

-- The live-only wizard creates the primary occurrence. Never recycle a room.
create function private.schedule_primary() returns trigger language plpgsql security definer set search_path='' as $$
declare mins int:=coalesce((new.course_details->>'minutes')::int,60);
begin
 if tg_op='UPDATE' then
  if old.format=new.format and old.starts_at is not distinct from new.starts_at and
   old.course_details->>'minutes' is not distinct from new.course_details->>'minutes' then return new;end if;
  if exists(select from private.live_classes where class_id=new.id and primary_slot and cancelled_at is null and opened_at is not null)
   then raise exception 'Use Live sessions to schedule another date';end if;
  update private.live_classes set cancelled_at=now() where class_id=new.id and primary_slot and cancelled_at is null;
 end if;
 if new.format='live' and new.session_url='https://www.futureflipmultimedia.com/dashboard/classes' then
  if not public.can_edit() then raise exception 'Editor required';end if;
  insert into private.live_classes(class_id,host_id,title,starts_at,ends_at,primary_slot)
   values(new.id,auth.uid(),new.title,new.starts_at,new.starts_at+make_interval(mins=>mins),true);
 end if;
 return new;
end $$;
create trigger schedule_primary after insert or update on public.masterclasses for each row execute function private.schedule_primary();

create function public.plan_live_class(p_class uuid,p_title text,p_start timestamptz,p_minutes int,p_count int)
returns void language plpgsql security definer set search_path='' as $$
begin
 if not public.can_edit() or p_start is null or p_count is null or p_start<now()-interval '5 minutes' or p_count not between 1 and 12
 or p_minutes not between 5 and 240 or not exists(select from public.masterclasses where id=p_class and status<>'archived')
 then raise exception 'Check the schedule and editor permissions';end if;
 insert into private.live_classes(class_id,host_id,title,starts_at,ends_at)
 select p_class,auth.uid(),trim(p_title),s,s+make_interval(mins=>p_minutes)
 from generate_series(0,p_count-1) n cross join lateral (select p_start+interval '7 days'*n as s) dates;
end $$;
create unique index live_unique_time on private.live_classes(class_id,starts_at) where cancelled_at is null;

create function private.attended_seconds(r int8multirange) returns bigint language sql immutable set search_path='' as $$
 select coalesce(sum(upper(i)-lower(i)),0)::bigint from unnest(r) i
$$;
create function public.live_schedule(p_class uuid default null,p_editor boolean default false)
returns jsonb language sql stable security definer set search_path='' as $$
 select coalesce(jsonb_agg(jsonb_build_object(
 'id',s.id,'classId',c.id,'title',case when s.primary_slot then c.title else s.title end,
 'start',s.starts_at,'end',s.ends_at,'host',s.host_id=auth.uid() and p_editor,
 'hostName',coalesce(nullif(h.full_name,''),'FutureFlip host'),
 'status',case when s.cancelled_at is not null then 'cancelled'
  when s.stopped_at is not null or s.ends_at<=now() then 'ended'
  when c.status not in ('open','closed') or (not p_editor and e.status<>'confirmed') then 'unavailable'
  when s.opened_at is not null then 'live' else 'scheduled' end,
 'opened',s.opened_at is not null,'primary',s.primary_slot,'synced',s.last_sync,
 'seconds',private.attended_seconds(m.attended),
 'attendance',case when p_editor then coalesce((select jsonb_agg(jsonb_build_object(
 'name',r.member_name,'seconds',private.attended_seconds(a.attended)) order by r.member_name)
 from private.live_learners a join public.enrollments r on r.member_id=a.member_id and r.class_id=c.id
 where a.session_id=s.id and a.attended<>'{}'::int8multirange),'[]') else '[]'::jsonb end
 ) order by s.starts_at),'[]')
 from private.live_classes s join public.masterclasses c on c.id=s.class_id
 left join public.console_profiles h on h.id=s.host_id
 left join public.enrollments e on e.class_id=c.id and e.member_id=auth.uid()
 left join private.live_learners m on m.session_id=s.id and m.member_id=auth.uid()
 where (p_class is null or c.id=p_class) and case when p_editor then public.can_edit()
 else private.is_active_member(auth.uid()) and (e.status='confirmed' or m.attended<>'{}'::int8multirange) end
$$;

-- No participant can mark themselves present. This only allocates an opaque ID.
create function public.live_access(p_id uuid,p_action text)
returns jsonb language plpgsql security definer set search_path='' as $$
declare s private.live_classes; c public.masterclasses; who uuid:=auth.uid(); hosting boolean; person uuid; display text;
begin
 select * into strict s from private.live_classes where id=p_id for update;
 select * into strict c from public.masterclasses where id=s.class_id;
 hosting:=coalesce(s.host_id=who and public.can_edit(),false);
 if p_action='cancel' and hosting and s.opened_at is null then
  update private.live_classes set cancelled_at=now() where id=p_id;
  return '{}'::jsonb;
 end if;
 if p_action='check-stop' and hosting and s.opened_at is not null then return '{}'::jsonb; end if;
 if p_action='stop' and hosting and s.opened_at is not null then
  update private.live_classes set stopped_at=coalesce(stopped_at,now()) where id=p_id;
  return '{}'::jsonb;
 end if;
 if not hosting then
  select member_name into display from public.enrollments where class_id=c.id and member_id=who and status='confirmed' and private.is_active_member(who);
  if not found then raise exception 'Confirmed member required';end if;
 end if;
 if p_action='sync' and s.opened_at is not null and (s.last_sync is null or s.last_sync < now()-interval '20 seconds') then
  return '{}'::jsonb;
 end if;
 if s.stopped_at is not null or s.cancelled_at is not null or c.status not in ('open','closed')
 or now()>=s.ends_at or now()<s.starts_at-(case when hosting then interval '10 minutes' else interval '0' end)
 then raise exception 'Room unavailable';end if;
 if hosting and p_action in ('host','open') then
  if p_action='open' then update private.live_classes set opened_at=coalesce(opened_at,now()) where id=p_id;end if;
  select full_name into display from public.console_profiles where id=who;
  person:=s.id;
 elsif p_action='join' and not hosting and s.opened_at is not null then
  insert into private.live_learners(session_id,member_id) values(s.id,who)
   on conflict(session_id,member_id) do nothing;
  select participant into person from private.live_learners where session_id=s.id and member_id=who;
 else raise exception 'Room unavailable';end if;
 return jsonb_build_object('person',person,'name',coalesce(nullif(display,''),'FutureFlip host'),
 'start',extract(epoch from s.starts_at)::bigint,'end',floor(extract(epoch from s.ends_at))::bigint,'capacity',c.capacity);
end $$;

-- Only the server submits verified Daily reports. Union intervals across tabs,
-- reconnects and replayed reports, clipped to the actual class window.
create function public.record_live_report(p_id uuid,p_rows jsonb)
returns void language plpgsql security definer set search_path='' as $$
declare s private.live_classes; window_range int8range;
begin
 select * into strict s from private.live_classes where id=p_id and opened_at is not null for update;
 if least(now(),s.ends_at,s.stopped_at)<=greatest(s.starts_at,s.opened_at) then return;end if;
 update private.live_classes set last_sync=now() where id=p_id;
 window_range:=int8range(floor(extract(epoch from greatest(s.starts_at,s.opened_at)))::bigint,
 floor(extract(epoch from least(now(),s.ends_at,s.stopped_at)))::bigint,'[)');
 update private.live_learners a set attended=a.attended+q.periods
 from (select r.person,range_agg(int8range(r.arrived,r.departed,'[)') * window_range) periods
 from jsonb_to_recordset(p_rows) r(person uuid,arrived bigint,departed bigint)
 where r.departed>r.arrived group by r.person) q
 where a.session_id=s.id and a.participant=q.person;
end $$;
revoke all on function private.schedule_primary(),private.attended_seconds(int8multirange),public.plan_live_class(uuid,text,timestamptz,int,int),
 public.live_schedule(uuid,boolean),public.live_access(uuid,text),public.record_live_report(uuid,jsonb) from public,anon,authenticated;
grant execute on function public.plan_live_class(uuid,text,timestamptz,int,int),public.live_schedule(uuid,boolean),public.live_access(uuid,text) to authenticated;
grant execute on function public.record_live_report(uuid,jsonb) to service_role;

-- Resolve only revoked seats, never a caller-supplied provider identity.
create function public.revoked_live_seats(p_member uuid,p_enrollment uuid,p_class uuid)
returns table(session_id uuid,participant uuid) language sql stable security definer set search_path='' as $$
 select s.id,a.participant from private.live_classes s
 join public.masterclasses c on c.id=s.class_id
 join private.live_learners a on a.session_id=s.id
 join public.enrollments e on e.member_id=a.member_id and e.class_id=s.class_id
 where (e.id=p_enrollment or e.member_id=p_member or c.id=p_class)
 and s.opened_at is not null and s.stopped_at is null and s.ends_at>now()
 and (c.status not in ('open','closed') or e.status<>'confirmed' or not private.is_active_member(e.member_id))
$$;
revoke all on function public.revoked_live_seats(uuid,uuid,uuid) from public,anon,authenticated;
grant execute on function public.revoked_live_seats(uuid,uuid,uuid) to service_role;
