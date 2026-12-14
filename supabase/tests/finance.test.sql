begin;
create extension if not exists pgtap;
select plan(10);
select ok(not has_function_privilege('authenticated','public.apply_enrollment(uuid,text,text)','execute')
 and not has_function_privilege('authenticated','public.review_vote(uuid,timestamptz,boolean)','execute')
 and not has_function_privilege('authenticated','public.apply_event_pass(uuid,text)','execute')
 and not has_function_privilege('anon','public.finance_list(jsonb,integer)','execute'),'No direct financial review');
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

insert into public.events(id,title,slug,starts_at,published_at,ticket_demo)
values ('bf140000-0000-4000-8000-000000000006','Test','finance-event',now()+interval '1 day',now(),false);
insert into public.event_passes(event_id,member_id,email,tier_id,tier_name,price_sle,payment_method,reference,state,demo)
values ('bf140000-0000-4000-8000-000000000006','bf140000-0000-4000-8000-000000000003','learner@example.org',gen_random_uuid(),'VIP',30,'Afrimoney','TEST-private-reference','review',false);
select set_config('test.ticket',code,true) from private.customer_payments where kind='ticket' and reference='TEST-private-reference';
select set_config('test.course',code,true) from private.customer_payments where kind='class' and reference='test-private-reference';
set local role authenticated;
set local request.jwt.claim.sub='bf140000-0000-4000-8000-000000000002';
select ok(not public.can_review_payments(),'Editors start without payment permissions');
set local request.jwt.claim.sub='bf140000-0000-4000-8000-000000000001';
select public.set_payment_reviewer('bf140000-0000-4000-8000-000000000002',true);
select ok(public.finance_list('{"flag":"yes","q":"learner@example.org"}',1)->>'count'='2','Cross-product reference conflicts flagged');
set local request.jwt.claim.sub='bf140000-0000-4000-8000-000000000002';
select ok(public.can_review_payments() and public.finance_list('{"kind":"class","from":"2020-01-01"}',1)#>>'{rows,0,status}'='review','Delegated review queue');
do $$ declare t text:=current_setting('test.ticket'); c text:=current_setting('test.course');begin
 begin perform public.manage_event_pass(gen_random_uuid(),'approve');raise exception 'legacy approval';exception when raise_exception then if sqlerrm<>'Open Payments for financial decisions' then raise;end if;end;
 begin perform public.review_enrollment(gen_random_uuid(),'refunded','confirmed');raise exception 'legacy refund';exception when raise_exception then if sqlerrm<>'Open Payments for financial decisions' then raise;end if;end;
 begin perform public.finance_list('{}',0);raise exception 'export';exception when raise_exception then if sqlerrm<>'Payment access required' then raise;end if;end;
 begin perform public.finance_decide(t,0,'approve',2999,'','');raise exception 'wrong amount';exception when raise_exception then if sqlerrm not like 'Amount mismatch%' then raise;end if;end;
 perform public.finance_decide(t,0,'approve',3000,'','');
 begin perform public.finance_decide(t,0,'approve',3000,'','');raise exception 'double';exception when raise_exception then if sqlerrm not like 'Payment changed%' then raise;end if;end;
 begin perform public.finance_decide(c,0,'approve',1500,'','');raise exception 'reuse';exception when raise_exception then if sqlerrm not like 'This reference%' then raise;end if;end;
 perform public.finance_decide(c,0,'reject',0,'Check receipt','');
 begin perform public.finance_decide(t,1,'refund',3000,'returned','QA-refund');raise exception 'refund';exception when raise_exception then if sqlerrm<>'Payment access required' then raise;end if;end;
end $$;
select ok(public.finance_list('{"q":"learner@example.org"}',1)->>'count'='0','Editor cannot browse settled payments');
set local request.jwt.claim.sub='bf140000-0000-4000-8000-000000000001';
select public.finance_decide(current_setting('test.ticket'),1,'refund',3000,'Returned funds','QA-refund');
select ok(public.finance_list('{"q":"learner@example.org"}',0)#>>'{totals,0,refunded}'='3000','Refund in report');
select ok(exists(select from public.event_passes where reference='TEST-private-reference' and state='rejected' and issued_at is not null),'Refund releases admission');
select public.set_payment_reviewer('bf140000-0000-4000-8000-000000000002',false);
set local request.jwt.claim.sub='bf140000-0000-4000-8000-000000000002';
select ok(not public.can_review_payments(),'Reviewer revocation');
set local request.jwt.claim.sub='bf140000-0000-4000-8000-000000000003';
select ok(jsonb_array_length(public.payment_notifications())=2 and public.read_payment_notification((public.payment_notifications()->0->>'id')::uuid),'Member notifications and read state');
select ok(exists(select from jsonb_array_elements(public.member_payments()) p where p->>'reason'='Check receipt'),'Rejection reason reaches customer');
select * from finish();
rollback;
