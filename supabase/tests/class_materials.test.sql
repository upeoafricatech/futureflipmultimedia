begin;
create extension if not exists pgtap;
select plan(3);
select ok(not has_function_privilege('anon','public.class_materials(uuid,boolean)','execute') and
 not has_table_privilege('authenticated','private.class_materials','select,insert,update,delete'),'Private metadata');
select ok(exists(select from storage.buckets where id='class-materials' and not public) and
 exists(select from pg_policies where schemaname='storage' and tablename='objects' and policyname='class_materials_private' and permissive='RESTRICTIVE'),'Private objects');

do $$ declare
 editor uuid:=gen_random_uuid(); a uuid:=gen_random_uuid(); b uuid:=gen_random_uuid();
 c uuid:=gen_random_uuid(); v uuid; f uuid:=gen_random_uuid(); g uuid:=gen_random_uuid();
 state text;
begin
 insert into auth.users(id,email,email_confirmed_at,raw_user_meta_data) values
 (editor,'qa-material@futureflipmultimedia.com',now(),'{}'),(a,'qa-a@example.org',now(),'{}'),(b,'qa-b@example.org',now(),'{}');
 insert into public.console_profiles(id,email,role) values(editor,'qa-material@futureflipmultimedia.com','editor') on conflict(id) do update set role='editor';
 perform set_config('request.jwt.claim.sub',editor::text,true);
 insert into public.masterclasses(id,title,topic,summary,format,session_url,fee,currency,status)
 values(c,'QA','camera-basics','Test','recorded','https://youtu.be/AyML8xuKfoc',0,'SLE','open');
 select version_id into strict v from private.course_lessons where class_id=c;
 insert into storage.objects(bucket_id,name) values
 ('class-materials',c::text||'/'||editor::text||'/'||f::text||'.pdf'),
 ('class-materials',c::text||'/'||editor::text||'/'||g::text||'.txt');
 perform public.change_class_material(c,v,null,f,'Practice','pdf',200);
 if public.class_materials(c,true)#>>'{files,0,id}' is distinct from f::text then raise exception 'attach';end if;
 perform set_config('request.jwt.claim.sub',b::text,true);
 if public.class_materials(c,false) is not null or public.class_materials(c,true) is not null then raise exception 'unenrolled access';end if;
 begin perform public.change_class_material(c,v,f,null,null,null,null);raise exception 'member changed';exception when raise_exception then if sqlerrm<>'Editor required' then raise;end if;end;
 insert into public.enrollments(class_id,member_id,email,member_name,amount,currency,status) values(c,a,'qa-a@example.org','QA',0,'SLE','confirmed');
 perform set_config('request.jwt.claim.sub',a::text,true);
 if public.class_materials(c,false)#>>'{files,0,version}' is distinct from v::text then raise exception 'lesson visibility';end if;
 update public.masterclasses set status='closed' where id=c;
 if public.class_materials(c,false) is null then raise exception 'closed course';end if;
 update public.profiles set suspended_at=now() where id=a;
 if public.class_materials(c,false) is not null then raise exception 'suspended';end if;
 update public.profiles set suspended_at=null where id=a;
 foreach state in array array['pending','waitlisted','submitted','rejected','refunded','cancelled'] loop
  update public.enrollments set status=state where class_id=c;
  if public.class_materials(c,false) is not null then raise exception 'access %',state;end if;
 end loop;
 update public.enrollments set status='confirmed' where class_id=c;
 perform set_config('request.jwt.claim.sub',editor::text,true);
 perform public.change_class_material(c,v,f,g,'Replacement','txt',202);
 if jsonb_array_length(public.class_materials(c,true)->'files')<>1 or public.class_materials(c,true)#>>'{files,0,id}' is distinct from g::text then raise exception 'replace';end if;
 perform public.change_class_material(c,v,g,null,null,null,null);
 if public.class_materials(c,true)->'files'<>'[]'::jsonb then raise exception 'withdraw';end if;
 update public.masterclasses set status='archived' where id=c;
 perform set_config('request.jwt.claim.sub',a::text,true);
 if public.class_materials(c,false) is not null then raise exception 'archive';end if;
end $$;
select ok(true,'Editor attach, replace, remove and learner eligibility');
select * from finish();
rollback;
