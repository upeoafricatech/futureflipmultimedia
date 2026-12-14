-- Store only each member's preferences. Titles, eligibility and times always
-- come from the current published schedule, never a copy of a booking.
create table public.schedule_reminders (
 member_id uuid not null references auth.users(id) on delete cascade,
 kind text not null check (kind in ('event','class','vote')),
 target uuid not null,
 minutes integer not null check (minutes in (15,60,1440)),
 read_for bigint,
 primary key(member_id,kind,target)
);
alter table public.schedule_reminders enable row level security;
revoke all on public.schedule_reminders from public,anon,authenticated;
grant select,insert,delete,update on public.schedule_reminders to authenticated;
create policy own_schedule on public.schedule_reminders for all to authenticated
 using (member_id=(select auth.uid()) and (select public.is_active_member()))
 with check (member_id=(select auth.uid()) and (select public.is_active_member()));
