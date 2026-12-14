begin;
create extension if not exists pgtap;
select plan(6);
select ok(not has_table_privilege('authenticated','private.customer_payments','select') and
 not has_function_privilege('anon','public.member_payments(text)','execute') and
 not has_function_privilege('authenticated','public.guest_payments(text,text)','execute'),'No direct access');
insert into auth.users(id,email,email_confirmed_at,raw_user_meta_data) values
 ('40000000-0000-4000-8000-000000000001','learner-a@example.org',now(),'{}'),
 ('40000000-0000-4000-8000-000000000002','learner-b@example.org',now(),'{}');
insert into public.masterclasses(id,title,topic,summary,format,session_url,fee,currency,instructions)
values ('40000000-0000-4000-8000-000000000003','Course','photography','Test','recorded','https://www.youtube.com/watch?v=JliTptW6Sl0',15.35,'SLE','Pay');
insert into public.enrollments(class_id,member_id,email,member_name,amount,currency,status)
values ('40000000-0000-4000-8000-000000000003','40000000-0000-4000-8000-000000000001','learner-a@example.org','Test',15.35,'SLE','pending');
set local request.jwt.claim.sub='40000000-0000-4000-8000-000000000001';
set local role authenticated;
select ok(public.member_payments()->0->>'status'='due' and public.member_payments(public.member_payments()->0->>'code')='[]','Due has no receipt');
reset role;
update public.enrollments set status='submitted',method='Cash',reference='qa-paid' where member_id=auth.uid();
select ok(public.member_payments()->0->>'status'='review','Submission awaiting review');
update public.enrollments set status='confirmed',reviewed_at=now() where member_id=auth.uid();
select set_config('test.code',public.member_payments()->0->>'code',true);
select ok(public.member_payments(current_setting('test.code'))->0->>'minor'='1535','Confirmed receipt with exact amount');
update public.enrollments set status='refunded',reviewed_at=now() where member_id=auth.uid();
select ok(public.member_payments(current_setting('test.code'))->0->>'status'='refunded' and public.member_payments()->0->>'paid' is not null and jsonb_array_length(public.member_payments())=1,'Refund retains payment and code');
set local request.jwt.claim.sub='40000000-0000-4000-8000-000000000002';
set local role authenticated;
select ok(public.member_payments(current_setting('test.code'))='[]','No cross-member receipts');
select * from finish();
rollback;
