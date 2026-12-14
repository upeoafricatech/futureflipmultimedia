begin;
-- Exercise the underlying domain rules in this transaction only. Finance tests cover the exposed permission boundary.
grant execute on function public.apply_enrollment(uuid,text,text) to authenticated;
create extension if not exists pgtap;
select plan(3);
select ok(not has_function_privilege('anon','public.learning_dashboard()','execute') and
 not has_function_privilege('anon','public.save_lesson_progress(uuid,uuid,int,text,timestamptz)','execute'),'No anonymous learning access');
select ok(not has_table_privilege('authenticated','private.lesson_progress','insert') and
 not has_table_privilege('authenticated','private.course_lessons','select'),'No direct learner writes or syllabus bypass');
insert into auth.users(id,email,email_confirmed_at,raw_user_meta_data) values
 ('40000000-0000-4000-8000-000000000001','learner-a@example.org',now(),'{}'),
 ('40000000-0000-4000-8000-000000000002','learner-b@example.org',now(),'{}');
insert into auth.users(id,email,email_confirmed_at,raw_user_meta_data) values
 ('40000000-0000-4000-8000-000000000005','qa-learning@futureflipmultimedia.com',now(),'{}');
insert into public.console_profiles(id,email,role) values
 ('40000000-0000-4000-8000-000000000005','qa-learning@futureflipmultimedia.com','editor') on conflict(id) do update set role='editor';
set local request.jwt.claim.sub='40000000-0000-4000-8000-000000000005';
set local role authenticated;
insert into public.masterclasses(id,title,topic,summary,format,session_url,fee,currency,status,modules)
values ('40000000-0000-4000-8000-000000000003','Course','photography','Test','recorded','https://www.youtube.com/watch?v=JliTptW6Sl0',0,'SLE','open',
 '[{"title":"First","videoId":"p2S98wf2ZYE","notes":"Private","id":"40000000-0000-4000-8000-000000000004"}]');
set local request.jwt.claim.sub='40000000-0000-4000-8000-000000000001';
set local role authenticated;
do $$ declare c uuid:='40000000-0000-4000-8000-000000000003'; v uuid; j jsonb; s jsonb;
begin
 select value into strict j from jsonb_array_elements(public.learning_dashboard()) where value->>'id'=c::text;
 if j#>>'{lessons,1,notes}' is not null or j#>>'{lessons,0,videoId}' is not null then raise exception 'leak';end if;
 v:=(j#>>'{lessons,0,version}')::uuid;
 begin perform public.save_lesson_progress(c,v,100,null,null);raise exception 'unenrolled';exception when raise_exception then if sqlerrm<>'Enrolment required' then raise;end if;end;
end $$;
reset role;
set local role service_role;
select public.verified_member_form('40000000-0000-4000-8000-000000000001','enroll_class','{"p_class":"40000000-0000-4000-8000-000000000003","p_revision":1}');
select public.verified_member_form('40000000-0000-4000-8000-000000000002','enroll_class','{"p_class":"40000000-0000-4000-8000-000000000003","p_revision":1}');
reset role;
set local role authenticated;
do $$ declare c uuid:='40000000-0000-4000-8000-000000000003'; v uuid; j jsonb; s jsonb;
begin
 select value into strict j from jsonb_array_elements(public.learning_dashboard()) where value->>'id'=c::text;
 if j#>>'{lessons,1,notes}' is distinct from 'Private' or j#>>'{lessons,0,videoId}' is distinct from 'JliTptW6Sl0' then raise exception 'lessons missing';end if;
 v:=(j#>>'{lessons,0,version}')::uuid;
 s:=public.save_lesson_progress(c,v,65,null,null);
 if s->>'seconds'<>'65' then raise exception 'resume';end if;
 begin perform public.save_lesson_progress(c,v,4,null,null);raise exception 'stale write';exception when raise_exception then if sqlerrm<>'Progress changed in another tab' then raise;end if;end;
 s:=public.save_lesson_progress(c,v,70,'ended',(s->>'updated')::timestamptz);
 if (public.save_lesson_progress(c,v,70,'ended',null)->>'completed') is distinct from (s->>'completed') then raise exception 'duplicate end';end if;
 if s->>'earned' is not null then raise exception 'premature completion';end if;
 s:=public.save_lesson_progress(c,(j#>>'{lessons,1,version}')::uuid,0,'manual',null);
 if s->>'earned' is null then raise exception 'missing award';end if;
 perform set_config('request.jwt.claim.sub','40000000-0000-4000-8000-000000000002',true);
 select value into strict j from jsonb_array_elements(public.learning_dashboard()) where value->>'id'=c::text;
 if j->>'earned' is not null or j#>>'{lessons,0,seconds}'<>'0' then raise exception 'cross member';end if;
 perform public.save_lesson_progress(c,v,15,null,null);
 perform public.save_lesson_progress(c,(j#>>'{lessons,1,version}')::uuid,30,'ended',null);
 select value into strict j from jsonb_array_elements(public.learning_dashboard()) where value->>'id'=c::text;
 if j#>>'{lessons,0,seconds}'<>'15' or j->>'earned' is not null then raise exception 'wrong resume';end if;
 s:=public.save_lesson_progress(c,v,80,'manual',(j#>>'{lessons,0,updated}')::timestamptz);
 if s->>'earned' is null then raise exception 'out of order';end if;
end $$;
reset role;
set local request.jwt.claim.sub='40000000-0000-4000-8000-000000000001';
update public.masterclasses set modules='[{"title":"Extra","videoId":"aaaaaaaaaaa"}]'::jsonb||modules where id='40000000-0000-4000-8000-000000000003';
do $$ declare j jsonb;begin
 select value into strict j from jsonb_array_elements(public.learning_dashboard()) where value->>'id'='40000000-0000-4000-8000-000000000003';
 if j#>>'{lessons,2,completed}' is null or j#>>'{lessons,1,required}'<>'false' then raise exception 'order or pin';end if;
end $$;
update public.masterclasses set modules=jsonb_set(modules,'{1,videoId}','"bbbbbbbbbbb"') where id='40000000-0000-4000-8000-000000000003';
do $$ declare j jsonb;begin
 select value into strict j from jsonb_array_elements(public.learning_dashboard()) where value->>'id'='40000000-0000-4000-8000-000000000003';
 if j#>>'{lessons,2,completed}' is not null or j->>'earned' is null or j#>>'{past,0,title}' is distinct from 'First' then raise exception 'replacement';end if;
end $$;
update public.masterclasses set status='archived' where id='40000000-0000-4000-8000-000000000003';
set local role authenticated;
select ok(exists(select from jsonb_array_elements(public.learning_dashboard()) j where j->>'id'='40000000-0000-4000-8000-000000000003' and j#>>'{lessons,0,videoId}' is null and j->>'earned' is not null),'Archive retains history only');
reset role;
do $$ declare
 c uuid:='40000000-0000-4000-8000-000000000006';
 a uuid:='40000000-0000-4000-8000-000000000001';
 b uuid:='40000000-0000-4000-8000-000000000002';
 editor uuid:='40000000-0000-4000-8000-000000000005';
 e uuid; j jsonb; v uuid;
begin
 perform set_config('request.jwt.claim.sub',editor::text,true);
 insert into public.masterclasses(id,title,topic,summary,format,session_url,fee,currency,status,capacity,instructions,course_details)
 values(c,'Paid test','photography','Test','recorded','https://youtu.be/JliTptW6Sl0',1,'SLE','open',1,'Test','{"intro":{"title":"Start","notes":"Restricted"}}');
 if public.verified_member_form(a,'enroll_class',jsonb_build_object('p_class',c,'p_revision',1))<>'pending' then raise exception 'payment missing';end if;
 if public.verified_member_form(b,'enroll_class',jsonb_build_object('p_class',c,'p_revision',1))<>'waitlisted' then raise exception 'capacity';end if;
 select id into strict e from public.enrollments where member_id=a and class_id=c;
 perform public.verified_member_form(a,'submit_class_payment',jsonb_build_object('p_id',e,'p_method','Cash','p_reference','QA-learning-1'));
 perform set_config('request.jwt.claim.sub',a::text,true);
 select value into strict j from jsonb_array_elements(public.learning_dashboard()) where value->>'id'=c::text;
 if j#>>'{lessons,0,videoId}' is not null then raise exception 'unreviewed';end if;
 perform set_config('request.jwt.claim.sub',editor::text,true);
 perform public.apply_enrollment(e,'confirmed','submitted');
 perform set_config('request.jwt.claim.sub',a::text,true);
 select value into strict j from jsonb_array_elements(public.learning_dashboard()) where value->>'id'=c::text;
 if j#>>'{lessons,0,notes}' is distinct from 'Restricted' then raise exception 'paid access';end if;
 v:=(j#>>'{lessons,0,version}')::uuid;
 perform public.save_lesson_progress(c,v,20,null,null);
 perform set_config('request.jwt.claim.sub',editor::text,true);
 perform public.apply_enrollment(e,'refunded','confirmed');
 perform public.apply_enrollment((select id from public.enrollments where member_id=b and class_id=c),'admit','waitlisted');
 perform set_config('request.jwt.claim.sub',a::text,true);
 select value into strict j from jsonb_array_elements(public.learning_dashboard()) where value->>'id'=c::text;
 if j#>>'{lessons,0,notes}' is not null then raise exception 'refund leak';end if;
 begin perform public.save_lesson_progress(c,v,25,null,null);raise exception 'refunded';exception when raise_exception then if sqlerrm<>'Enrolment required' then raise;end if;end;
end $$;
select * from finish();
rollback;
