begin;
create extension if not exists pgtap;
select plan(1);
insert into auth.users(id,email,email_confirmed_at,raw_user_meta_data) values
 ('40000000-0000-4000-8000-000000007730','schedule-one@example.org',now(),'{}'),
 ('40000000-0000-4000-8000-000000007731','schedule-two@example.org',now(),'{}');
set local role authenticated;
set local request.jwt.claim.sub='40000000-0000-4000-8000-000000007730';
insert into public.schedule_reminders(member_id,kind,target,minutes) values(auth.uid(),'event',gen_random_uuid(),15);
set local request.jwt.claim.sub='40000000-0000-4000-8000-000000007731';
do $$ begin
 if exists(select from public.schedule_reminders) then raise exception 'Other reminder visible';end if;
 update public.schedule_reminders set read_for=1;
 if found then raise exception 'Other reminder changed';end if;
 delete from public.schedule_reminders;
 if found then raise exception 'Other reminder deleted';end if;
 begin
 insert into public.schedule_reminders values('40000000-0000-4000-8000-000000007730','vote',gen_random_uuid(),15,null);
 raise exception 'Forged reminder';
 exception when insufficient_privilege then null;end;
 begin
 insert into public.schedule_reminders values(auth.uid(),'event',gen_random_uuid(),2,null);
 raise exception 'Invalid offset';
 exception when check_violation then null;end;
end $$;
reset role;
update public.profiles set suspended_at=now() where id='40000000-0000-4000-8000-000000007730';
set local role authenticated;
set local request.jwt.claim.sub='40000000-0000-4000-8000-000000007730';
do $$ begin
 if exists(select from public.schedule_reminders) then raise exception 'Suspended member';end if;
end $$;
reset role;
select pass('Reminders are private to active members and validate lead times');
select * from finish();
rollback;
