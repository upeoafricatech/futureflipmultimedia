begin;
create extension if not exists pgtap;
select plan(1);
insert into auth.users(id,email,email_confirmed_at,raw_user_meta_data)
 values ('40000000-0000-4000-8000-000000000009','module-test@example.org',now(),'{}');
insert into public.masterclasses(id,title,topic,summary,format,session_url,fee,currency,status,modules)
 values ('40000000-0000-4000-8000-000000000001','QA','photography','Test','recorded','https://youtu.be/JliTptW6Sl0',0,'SLE','open','[{"title":"First","videoId":"p2S98wf2ZYE"}]');
select set_config('request.jwt.claim.sub','40000000-0000-4000-8000-000000000009',true);
set local role authenticated;
do $$ begin
 if has_function_privilege('anon','public.my_class_modules()','execute') or exists(select from public.my_class_modules()) then raise exception 'Modules visible before enrolment';end if;
end $$;
reset role;
insert into public.enrollments(class_id,member_id,email,member_name,amount,currency,status)
values ('40000000-0000-4000-8000-000000000001','40000000-0000-4000-8000-000000000009','module-test@example.org','QA',0,'SLE','confirmed');
set local role authenticated;
do $$ begin
 if not exists(select from public.my_class_modules() where modules#>>'{0,title}'='First') then raise exception 'Missing modules';end if;
end $$;
reset role;
update public.masterclasses set status='archived' where id='40000000-0000-4000-8000-000000000001';
set local role authenticated;
select is((select count(*) from public.my_class_modules()),0::bigint,'Archiving ends module access');
select * from finish();
rollback;
