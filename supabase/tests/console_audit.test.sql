begin;
-- Exercise the underlying domain rules in this transaction only. Finance tests cover the exposed permission boundary.
grant execute on function public.apply_enrollment(uuid,text,text) to authenticated;
create extension if not exists pgtap;
select plan(11);
select ok((select count(*)=3 from public.partners where slug in ('slik-tv','epic-radio-99-3-fm','orange-money')),'Public partners seeded');
select ok(not has_table_privilege('authenticated','private.console_activity','select,insert,update,delete') and not has_function_privilege('anon','public.console_audit(text,text,integer)','execute'),'No direct access');
insert into auth.users(id,email,email_confirmed_at,raw_user_meta_data) values
 ('bf140000-0000-4000-8000-000000000001','member-owner@futureflipmultimedia.com',now(),'{"console_signup":true}'),
 ('bf140000-0000-4000-8000-000000000002','member-editor@futureflipmultimedia.com',now(),'{"console_signup":true}');
update public.console_profiles set role='owner' where id='bf140000-0000-4000-8000-000000000001';
update public.console_profiles set role='editor' where id='bf140000-0000-4000-8000-000000000002';
insert into auth.users(id,email,email_confirmed_at,raw_user_meta_data) values
 ('bf140000-0000-4000-8000-000000000003','learner@example.org',now(),'{}');
insert into public.masterclasses(id,title,topic,summary,format,session_url,fee,currency,instructions,status)
values ('bf140000-0000-4000-8000-000000000004','Course','photography','Test','recorded','https://www.youtube.com/watch?v=JliTptW6Sl0',15,'SLE','Pay','open');
insert into public.enrollments(id,class_id,member_id,email,member_name,amount,currency,status,method,reference)
values ('bf140000-0000-4000-8000-000000000005','bf140000-0000-4000-8000-000000000004','bf140000-0000-4000-8000-000000000003','learner@example.org','Test',15,'SLE','submitted','Cash','test-private-reference');
set local request.jwt.claim.sub='bf140000-0000-4000-8000-000000000001';
update public.console_profiles set role='sales' where id='bf140000-0000-4000-8000-000000000002';
update public.console_profiles set role='editor' where id='bf140000-0000-4000-8000-000000000002';
set local role authenticated;
set local request.jwt.claim.sub='bf140000-0000-4000-8000-000000000002';
select public.apply_enrollment('bf140000-0000-4000-8000-000000000005','confirmed','submitted');
insert into public.partners(name,slug) values('Test','audit-qa');
update public.partners set name='Updated partner',blurb='private text' where slug='audit-qa';
update public.partners set name=name where slug='audit-qa';
update public.partners set deleted_at=now() where slug='audit-qa';
set local role anon;
select ok(not exists(select from public.partner_logos() where name='Updated partner'),'Visitors cannot see trashed partners');
set local role authenticated;
update public.partners set deleted_at=null where slug='audit-qa';
set local role anon;
select ok(exists(select from public.partner_logos() p where name='Updated partner' and not (to_jsonb(p) ? 'blurb')),'Visitors see only public fields on restored records');
set local role authenticated;
delete from public.partners where slug='audit-qa';
select ok(not exists(select from public.console_audit('','',0)),'Editor cannot view audit');
set local request.jwt.claim.sub='bf140000-0000-4000-8000-000000000001';
select ok((select count(distinct action)=5 and count(*)=5 from public.console_audit('member-editor','partners',0)),'Actor, create, update, trash, restore and delete tracked without no-op');
select ok(exists(select from public.console_audit('updated partner','partners',0) where previous_value='Test' and new_value='Updated partner' and fields=array['blurb','name'] and created_at is not null),'Names and field changes tracked');
select ok(not exists(select from public.console_audit('','partners',0) a where to_jsonb(a)::text like '%private text%'),'No raw blurb');
select ok(exists(select from public.console_audit('','access',0) where action='staff_role'),'Existing access history preserved');
select ok(exists(select from public.console_audit('member-editor','enrollments',0) a
 where previous_value='submitted' and new_value='confirmed' and subject_id='bf140000-0000-4000-8000-000000000005'
 and to_jsonb(a)::text not like '%test-private-reference%'),'Quick edit records the reviewer and transition without storing the payment reference');
set local request.jwt.claim.sub='bf140000-0000-4000-8000-000000000003';
select ok(public.member_payments()->0->>'status'='paid','Approval updates the learner payment history');
select * from finish();
rollback;
