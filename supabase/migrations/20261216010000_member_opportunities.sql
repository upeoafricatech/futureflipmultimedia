create table public.certificates(
 id uuid primary key references public.enrollments on delete cascade,
 code uuid unique not null default gen_random_uuid(),recipient text not null, title text not null,
 issued_at timestamptz not null default now(),revoked_at timestamptz
);
alter table public.certificates enable row level security;
revoke all on public.certificates from anon,authenticated,public;
grant select on public.certificates to authenticated;
create policy certificate_reader on public.certificates for select to authenticated using(public.can_edit() or (public.is_active_member() and exists(select from public.enrollments e where e.id=certificates.id and e.member_id=auth.uid() and e.status='confirmed')));
create trigger log_staff_change after insert or update on public.certificates for each row execute function private.record_console_activity();

create function public.completion_awards(p_staff boolean) returns jsonb language sql stable security definer set search_path='' as $$
 select coalesce(jsonb_agg(jsonb_build_object('id',e.id,'name',coalesce(a.recipient,e.member_name),'title',coalesce(a.title,c.title),
 'earned',l.earned_at,'issued',a.issued_at,'revoked',a.revoked_at,'code',a.code) order by l.earned_at desc),'[]')
 from public.enrollments e join private.learning_records l on l.enrollment_id=e.id join public.masterclasses c on c.id=e.class_id
 left join public.certificates a on a.id=e.id where e.status='confirmed' and l.earned_at is not null
 and case when p_staff then public.can_edit() else public.is_active_member() and e.member_id=auth.uid() end
$$;
create function public.manage_award(p_id uuid,p_issue boolean) returns void language plpgsql security definer set search_path='' as $$
begin
 if public.can_edit() is not true then raise insufficient_privilege;end if;
 if p_issue then
 insert into public.certificates(id,recipient,title)
 select e.id,e.member_name,c.title from public.enrollments e join private.learning_records l on l.enrollment_id=e.id join public.masterclasses c on c.id=e.class_id
 where e.id=p_id and e.status='confirmed' and l.earned_at is not null for update of e
 on conflict(id) do nothing;
 else
 update public.certificates set revoked_at=now() where id=p_id and revoked_at is null;
 end if;
 if not found then raise exception 'Certificate unavailable';end if;
end $$;
create function public.verify_award(p_code uuid) returns jsonb language sql stable security definer set search_path='' as $$
 select jsonb_build_object('recipient',left(a.recipient,1)||'.','title',a.title,'issued',a.issued_at)
 from public.certificates a join public.enrollments e on e.id=a.id
 where a.code=p_code and a.revoked_at is null and e.status='confirmed'
$$;
revoke all on function public.completion_awards(boolean),public.manage_award(uuid,boolean),public.verify_award(uuid) from public,anon;
grant execute on function public.completion_awards(boolean),public.manage_award(uuid,boolean) to authenticated;
grant execute on function public.verify_award(uuid) to anon,authenticated;
create table public.audition_calls(
 id uuid primary key default gen_random_uuid(), show_slug text not null references public.show_pages(slug),
 season_id uuid not null, title text not null check(length(trim(title)) between 3 and 100),
 brief text not null check(length(trim(brief)) between 5 and 1500),
 deadline timestamptz not null, closed boolean not null default false, unique(show_slug,season_id)
);
create table public.audition_entries(
 id uuid primary key default gen_random_uuid(), call_id uuid not null references public.audition_calls,
 member_id uuid not null references auth.users on delete cascade, stage_name text not null check(length(trim(stage_name)) between 2 and 80),
 video text not null check(video ~ '^[A-Za-z0-9_-]{11}$'), statement text not null check(length(trim(statement)) between 5 and 1200),
 submitted timestamptz not null default now(),status text not null default 'submitted' check(status in ('submitted','shortlisted','invited','selected','declined','withdrawn')),
 audition_at timestamptz, details text check(length(details)<=500), unique(call_id,member_id)
);
alter table public.audition_calls enable row level security;
alter table public.audition_entries enable row level security;
revoke all on public.audition_calls,public.audition_entries from public,anon,authenticated;
grant select on public.audition_calls to anon,authenticated;
grant select on public.audition_entries to authenticated;
grant insert,update(closed) on public.audition_calls to authenticated;
create policy read_calls on public.audition_calls for select using(true);
create policy create_calls on public.audition_calls for insert to authenticated with check(public.can_edit() and deadline>now());
create policy close_calls on public.audition_calls for update to authenticated using(public.can_edit()) with check(closed);
create policy read_entries on public.audition_entries for select to authenticated using(public.can_edit() or (member_id=auth.uid() and public.is_active_member()));
create trigger log_staff_change after insert or update on public.audition_calls for each row execute function private.record_console_activity();
create trigger log_staff_change after update on public.audition_entries for each row execute function private.record_console_activity();

create function public.audition_action(p_id uuid,p_action text,p_data jsonb)
returns void language plpgsql security definer set search_path='' as $$
begin
 if auth.uid() is null then raise insufficient_privilege;end if;
 if p_action='apply' and public.is_active_member() then
  perform from public.audition_calls where id=p_id and not closed and deadline>clock_timestamp() for update;
  if not found or p_data->>'consent' is distinct from 'yes' then raise exception 'Application unavailable';end if;
  insert into public.audition_entries(call_id,member_id,stage_name,video,statement)
  values(p_id,auth.uid(),p_data->>'name',p_data->>'video',p_data->>'statement');
 elsif p_action='withdrawn' and public.is_active_member() then
  update public.audition_entries set status='withdrawn',details=null,audition_at=null where member_id=auth.uid() and id=p_id and status in ('submitted','shortlisted','invited');
 elsif public.can_edit() then
  update public.audition_entries set status=p_action,
   audition_at=case when p_action='invited' then (p_data->>'at')::timestamptz end,
   details=case when p_action='invited' then p_data->>'details' end
  where id=p_id and status=p_data->>'previous' and (
   (status='submitted' and p_action='shortlisted') or
   (status in ('shortlisted','invited') and p_action='invited' and (p_data->>'at')::timestamptz>now() and length(trim(p_data->>'details'))>=3) or
   (status='invited' and p_action='selected') or
   (status in ('submitted','shortlisted','invited') and p_action='declined'));
 else raise insufficient_privilege;end if;
 if not found then raise exception 'Application changed';end if;
end $$;
revoke all on function public.audition_action(uuid,text,jsonb) from public,anon;
grant execute on function public.audition_action(uuid,text,jsonb) to authenticated;
create table public.reminder_channels(
 member_id uuid primary key default auth.uid() references auth.users on delete cascade,
 email boolean not null default false
);
create table public.reminder_devices(
 endpoint text primary key check(length(endpoint)<=2048 and endpoint like 'https://%'),
 member_id uuid not null default auth.uid() references auth.users on delete cascade
);
create table private.reminder_delivery(
 id uuid primary key default gen_random_uuid(),member_id uuid not null references auth.users on delete cascade,
 kind text not null,target uuid not null,starts timestamptz not null,channel text not null,
 claimed timestamptz not null default now(),attempts integer not null default 1,delivered boolean not null default false,
 unique(member_id,kind,target,starts,channel)
);
alter table public.reminder_channels enable row level security;
alter table public.reminder_devices enable row level security;
alter table private.reminder_delivery enable row level security;
revoke all on private.reminder_delivery from public,anon,authenticated;
create policy worker_only on private.reminder_delivery for all to service_role using(true) with check(true);
revoke all on public.reminder_channels,public.reminder_devices from public,anon,authenticated;
grant select,insert,update,delete on public.reminder_channels,public.reminder_devices to authenticated;
create policy channel_owner on public.reminder_channels for all to authenticated using(member_id=auth.uid() and public.is_active_member()) with check(member_id=auth.uid() and public.is_active_member());
create policy device_owner on public.reminder_devices for all to authenticated using(member_id=auth.uid() and public.is_active_member()) with check(member_id=auth.uid() and public.is_active_member());
create function public.claim_reminders(p_email boolean,p_push boolean) returns jsonb language sql security definer set search_path='' as $$
 with times as (
 select 'event' kind,id target,starts_at starts from public.events where published_at<=now() and not cancelled and deleted_at is null
 union all select 'class',l.id,l.starts_at from private.live_classes l join public.masterclasses c on c.id=l.class_id where l.cancelled_at is null and l.stopped_at is null and c.status<>'archived'
 union all select 'vote',id,closes_at from public.voting_rounds where published and opens_at<=now() and not show_results
 ), due as (
 select s.member_id,s.kind,s.target,t.starts,d.channel,d.destination
 from public.schedule_reminders s join times t using(kind,target)
 join auth.users u on u.id=s.member_id
 cross join lateral (
 select 'email' channel,u.email::text destination where p_email and u.email_confirmed_at is not null and exists(select from public.reminder_channels c where c.member_id=s.member_id and c.email)
 union all select md5(x.endpoint),x.endpoint from public.reminder_devices x where p_push and x.member_id=s.member_id
 )d
 where t.starts>now() and t.starts<=now()+make_interval(mins=>s.minutes)
 and private.is_active_member(s.member_id)
 and (s.kind<>'vote' or not exists(select from public.votes v where v.round_id=s.target and v.voter_id=s.member_id))
 and (s.kind<>'class' or exists(select from private.live_classes l join public.enrollments e on e.class_id=l.class_id where l.id=s.target and e.member_id=s.member_id and e.status='confirmed'))
 ), claims as (
 insert into private.reminder_delivery as r(member_id,kind,target,starts,channel)
 select d.member_id,d.kind,d.target,d.starts,d.channel from due d left join private.reminder_delivery h using(member_id,kind,target,starts,channel)
 where h.id is null or (not h.delivered and h.attempts<3 and h.claimed<now()-interval '5 minutes')
 order by d.starts,d.member_id,d.target,d.channel limit 30
 on conflict(member_id,kind,target,starts,channel) do update set claimed=now(),attempts=r.attempts+1
 where not r.delivered and r.attempts<3 and r.claimed<now()-interval '5 minutes' returning *
 )
 select coalesce(jsonb_agg(jsonb_build_object('id',c.id,'email',c.channel='email','destination',d.destination,'starts',c.starts,'kind',c.kind)),'[]')
 from claims c join due d using(member_id,kind,target,starts,channel)
$$;
create function public.finish_reminder(p_id uuid,p_gone boolean) returns void language plpgsql security definer set search_path='' as $$
begin
 update private.reminder_delivery set delivered=true where id=p_id;
 if p_gone then delete from public.reminder_devices x using private.reminder_delivery d where d.id=p_id and x.member_id=d.member_id and md5(x.endpoint)=d.channel;end if;
end $$;
revoke all on function public.claim_reminders(boolean,boolean),public.finish_reminder(uuid,boolean) from public,anon,authenticated;
grant execute on function public.claim_reminders(boolean,boolean),public.finish_reminder(uuid,boolean) to service_role;
