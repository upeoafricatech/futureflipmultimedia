begin;
-- Exercise the underlying domain rules in this transaction only. Finance tests cover the exposed permission boundary.
grant execute on function public.apply_enrollment(uuid,text,text) to authenticated;
-- Transaction-local grant isolates the original business rules. verified_forms tests real API permissions.
grant execute on function public.enroll_class(uuid,integer),public.submit_class_payment(uuid,text,text) to authenticated;
create extension if not exists pgtap;
select plan(4);
insert into auth.users(id,email,email_confirmed_at,raw_user_meta_data) values ('20000000-0000-4000-8000-000000000003','programme@futureflipmultimedia.com',now(),'{"console_signup":true}'),('20000000-0000-4000-8000-000000000004','learner@example.org',now(),'{}');
update public.console_profiles set role='editor' where id='20000000-0000-4000-8000-000000000003';
select set_config('request.jwt.claim.sub','20000000-0000-4000-8000-000000000003',true);
set local role authenticated;
insert into public.masterclasses(id,title,topic,summary,format,session_url,fee,currency,instructions,status,capacity) values
('20000000-0000-4000-8000-000000000001','QA','photography','QA','recorded','https://youtu.be/JliTptW6Sl0',1,'SLE','test','open',1),
('20000000-0000-4000-8000-000000000002','QA','photography','QA','recorded','https://youtu.be/JliTptW6Sl0',0,'SLE','','open',1);
insert into public.contestants(show_slug,season_id,stage_name,act_type,bio,photo_src,photo_alt,consent,published)
select slug, (coalesce(published#>>'{winners,seasons,0,seasonId}',published#>>'{schedule,seasons,0,seasonId}'))::uuid,'QA',case when slug='dance-plus' then 'Team' else 'Rapper' end,'QA','/images/dance-plus/hero-collage.png','Test',true,slug='dance-plus' from public.show_pages;
set local role anon;
do $$ begin
 if (select count(*) from public.contestants where stage_name='QA')<>1 then raise exception 'draft visibility'; end if;
 if exists(select from public.available_classes() where session_url is not null or instructions is not null) then raise exception 'leak';end if;
end $$;
reset role;
select set_config('request.jwt.claim.sub','20000000-0000-4000-8000-000000000004',true);
set local role authenticated;
select public.enroll_class('20000000-0000-4000-8000-000000000001',1);
select public.enroll_class('20000000-0000-4000-8000-000000000002',1);
select public.submit_class_payment(id,'Cash','QA123') from public.enrollments where class_id='20000000-0000-4000-8000-000000000001';
do $$ begin
 if (select count(*) from public.available_classes() where title='QA' and session_url is not null)<>1 then raise exception 'unpaid access'; end if;
 if exists(select from public.masterclasses) then raise exception 'private class details';end if;
end $$;
reset role;
select set_config('request.jwt.claim.sub','20000000-0000-4000-8000-000000000003',true);
set local role authenticated;
select public.apply_enrollment(id,'confirmed','submitted') from public.enrollments where class_id='20000000-0000-4000-8000-000000000001';
reset role;
select set_config('request.jwt.claim.sub','20000000-0000-4000-8000-000000000004',true);
set local role authenticated;
select is((select count(*)::int from public.available_classes() where title='QA' and session_url is not null),2,'Free and verified access granted');
select throws_ok($q$update public.enrollments set status='confirmed'$q$,'42501',null,'Members cannot confirm their own seats');
reset role;
insert into auth.users (id,email,email_confirmed_at,raw_user_meta_data) values ('20000000-0000-4000-8000-000000000009','waiting@example.org',now(),'{}');
select set_config('request.jwt.claim.sub','20000000-0000-4000-8000-000000000009',true);
set local role authenticated;
do $$ begin
 if public.enroll_class('20000000-0000-4000-8000-000000000001',1)<>'waitlisted' then raise exception 'over capacity';end if;
 if exists(select from public.available_classes() where title='QA' and session_url is not null) then raise exception 'waitlist access';end if;
 begin
 perform public.review_enrollment(id,'admit','waitlisted') from public.enrollments;
 raise exception 'review permitted';
 exception when raise_exception then if sqlerrm <> 'Editor required' then raise;end if;end;
end $$;
reset role;
select set_config('request.jwt.claim.sub','20000000-0000-4000-8000-000000000003',true);
set local role authenticated;
select public.apply_enrollment(id,'refunded','confirmed') from public.enrollments where class_id='20000000-0000-4000-8000-000000000001' and status='confirmed';
select public.review_enrollment(id,'admit','waitlisted') from public.enrollments where class_id='20000000-0000-4000-8000-000000000001' and status='waitlisted';
select is((select status from public.enrollments where member_id='20000000-0000-4000-8000-000000000009'),'pending','Admitting from waitlist requires payment');
reset role;
insert into public.masterclasses(id,title,topic,summary,format,session_url,fee,currency,instructions,status,starts_at) values
('20000000-0000-4000-8000-000000000005','QA live','photography','QA','live','https://example.daily.co/qa',0,'SLE','','open',now()+interval '1 day');
select set_config('request.jwt.claim.sub','20000000-0000-4000-8000-000000000004',true);
set local role authenticated;
select public.enroll_class('20000000-0000-4000-8000-000000000005',1);
do $$ begin
 if exists(select from public.available_classes() where title='QA live' and session_url is not null) then raise exception 'early access';end if;
end $$;
reset role;
update public.masterclasses set starts_at=now()-interval '1 minute' where id='20000000-0000-4000-8000-000000000005';
set local role authenticated;
do $$ begin
 if not exists(select from public.available_classes() where title='QA live' and session_url is not null) then raise exception 'could not enter';end if;
end $$;
reset role;
update public.masterclasses set status='archived' where id='20000000-0000-4000-8000-000000000005';
set local role authenticated;
select ok((select session_url is null from public.available_classes() where title='QA live'),'Archived rooms are hidden');
select * from finish();
rollback;
