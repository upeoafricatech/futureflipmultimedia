begin;
create extension if not exists pgtap;
select plan(5);
select ok(not has_function_privilege('anon','public.learning_updates()','execute') and not has_table_privilege('authenticated','private.learning_reads','insert'),'No direct access');
insert into auth.users(id,email,email_confirmed_at,raw_user_meta_data) values
 ('40000000-0000-4000-8000-000000000001','a@example.org',now(),'{}'),
 ('40000000-0000-4000-8000-000000000002','b@example.org',now(),'{}'),
 ('40000000-0000-4000-8000-000000000005','qa-learning@futureflipmultimedia.com',now(),'{}');
insert into public.console_profiles(id,email,role) values
 ('40000000-0000-4000-8000-000000000005','qa-learning@futureflipmultimedia.com','editor') on conflict(id) do update set role='editor';
set local request.jwt.claim.sub='40000000-0000-4000-8000-000000000005';
set local role authenticated;
insert into public.masterclasses(id,title,topic,summary,format,session_url,fee,currency,status)
values ('40000000-0000-4000-8000-000000000003','Course','photography','Test','recorded','https://www.youtube.com/watch?v=JliTptW6Sl0',0,'SLE','open');
select public.plan_live_class('40000000-0000-4000-8000-000000000003','Workshop',now()+interval '30 minutes',30,1);
reset role;
set local role service_role;
select public.verified_member_form('40000000-0000-4000-8000-000000000001','enroll_class','{"p_class":"40000000-0000-4000-8000-000000000003","p_revision":1}');
reset role;
set local role authenticated;
select ok(public.learning_report()#>>'{0,confirmed}'='1','Editor can see enrolments');
set local request.jwt.claim.sub='40000000-0000-4000-8000-000000000001';
select ok(public.learning_report() is null and public.learning_updates()#>>'{0,kind}'='soon','Learner only sees own reminder');
select public.read_learning_update(public.learning_updates()#>>'{0,id}');
select ok(public.learning_updates()#>>'{0,unread}'='false','Read persists');
set local request.jwt.claim.sub='40000000-0000-4000-8000-000000000002';
select ok(public.learning_updates()='[]'::jsonb and not public.read_learning_update('invalid'),'Other learner cannot see or write notices');
select * from finish();
rollback;
