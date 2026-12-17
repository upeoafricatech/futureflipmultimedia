begin;
update public.billing_methods set enabled=true where id='monime_sandbox';
create extension if not exists pgtap;
select plan(8);
set local futureflip.isolated_sandbox='on';
insert into auth.users(id,email,email_confirmed_at,raw_user_meta_data) values
('bf140000-0000-4000-8000-000000000003','learner@example.org',now(),'{}');
insert into public.masterclasses(id,title,topic,summary,format,session_url,fee,currency,instructions,status)
values ('bf140000-0000-4000-8000-000000000004','Camera basics','photography','Test','recorded','https://www.youtube.com/watch?v=JliTptW6Sl0',15,'SLE','Pay','open');
insert into public.enrollments(id,class_id,member_id,email,member_name,amount,currency,status)
values ('bf140000-0000-4000-8000-000000000005','bf140000-0000-4000-8000-000000000004','bf140000-0000-4000-8000-000000000003','learner@example.org','Test',15,'SLE','pending');
insert into public.events(id,title,slug,starts_at,published_at,ticket_tiers,ticket_methods,ticket_demo)
values ('40000000-0000-4000-8000-000000001450','Test','hosted-qa',now()+interval '1 day',now(),
 '[{"id":"40000000-0000-4000-8000-000000001455","name":"VIP","limit":2,"price":50}]',array['Monime'],false);
do $$ declare req jsonb:='{"id":"40000000-0000-4000-8000-000000001451","email":"Guest@example.org","code":"digest","session":"token"}';
begin perform public.guest_access('request',req);perform public.guest_access('verify',req);end $$;
insert into public.contestants(id,show_slug,season_id,stage_name,act_type,bio,photo_src,photo_alt,consent,published)
select '40000000-0000-4000-8000-000000001452',slug,coalesce(published#>>'{winners,seasons,0,seasonId}',published#>>'{schedule,seasons,0,seasonId}')::uuid,'Artist QA','Rapper','Test','/images/dance-plus/hero-collage.png','Test',true,true from public.show_pages where slug='rap-rampage';
insert into public.voting_rounds(id,show_slug,season_id,season_label,title,opens_at,closes_at,fee,currency,instructions,published)
select '40000000-0000-4000-8000-000000001454',show_slug,season_id,'QA','Test round',now()-interval '1 hour',now()+interval '1 day',10,'SLE','Pay',true from public.contestants where stage_name='Artist QA';
insert into public.round_contestants values('40000000-0000-4000-8000-000000001454','40000000-0000-4000-8000-000000001452');

insert into auth.users(id,email,email_confirmed_at,raw_user_meta_data) values
 ('bf140000-0000-4000-8000-000000000001','monitor-owner@futureflipmultimedia.com',now(),'{"console_signup":true}'),
 ('bf140000-0000-4000-8000-000000000002','monitor-editor@futureflipmultimedia.com',now(),'{"console_signup":true}');
update public.console_profiles set role='owner' where id='bf140000-0000-4000-8000-000000000001';
update public.console_profiles set role='editor' where id='bf140000-0000-4000-8000-000000000002';
select set_config('qa.attempt',public.begin_hosted('bf140000-0000-4000-8000-000000000003',null,'sandbox',
 '{"kind":"class","target":"bf140000-0000-4000-8000-000000000005","minor":1500}')->>'id',true);
select public.resolve_hosted(current_setting('qa.attempt')::uuid,'sandbox','cos-admin',1500,'pending');
select public.log_gateway_delivery('sandbox','cos-admin','evt-qa','checkout_session.completed','failed');
select public.log_gateway_delivery('sandbox','cos-admin','evt-qa','checkout_session.completed','pending');
select set_config('qa.code',code,true) from private.customer_payments where source_id='bf140000-0000-4000-8000-000000000005';

select ok((select relrowsecurity from pg_class where oid='private.gateway_activity'::regclass)
 and not has_function_privilege('anon','public.gateway_monitor(text,text,text,integer,boolean)','execute')
 and not has_function_privilege('authenticated','public.finish_gateway_action(uuid,text)','execute')
 and not has_function_privilege('authenticated','public.log_gateway_delivery(text,text,text,text,text)','execute'),'Server-only delivery and completion');
set local role authenticated;
set local request.jwt.claim.sub='bf140000-0000-4000-8000-000000000002';
do $$ begin
 begin perform public.gateway_monitor('sandbox','sessions','',1,false);raise exception 'editor report';exception when raise_exception then if sqlerrm<>'Owner required' then raise;end if;end;
 begin perform public.start_gateway_action('check',current_setting('qa.attempt'));raise exception 'editor reconciliation';exception when raise_exception then if sqlerrm<>'Owner required' then raise;end if;end;
end $$;
set local request.jwt.claim.sub='bf140000-0000-4000-8000-000000000001';
select ok(public.gateway_monitor('sandbox','webhooks','evt-qa',1,true)#>>'{rows,0,repeated}'='true','Duplicate deliveries retained');
select ok(public.gateway_monitor('live','summary','',1,false)->>'failed'='0' and public.gateway_monitor('sandbox','summary','',1,false)->>'failed'='1','Separate mode diagnostics');
select ok(public.gateway_monitor('sandbox','sessions','cos-admin',1,true)#>>'{rows,0,state}'='pending','Session filter');
do $$ begin
 begin perform public.start_gateway_action('receipt',current_setting('qa.code'));raise exception 'unpaid receipt';exception when no_data_found then null;end;
end $$;
select set_config('qa.job',public.start_gateway_action('check',current_setting('qa.attempt'))->>'id',true);
set local role service_role;
select public.resolve_hosted(current_setting('qa.attempt')::uuid,'sandbox','cos-admin',1500,'completed');
select public.finish_gateway_action(current_setting('qa.job')::uuid,'completed');
set local role authenticated;
select ok(public.payment_operations(array[current_setting('qa.code')]) -> current_setting('qa.code') ->>'state'='completed','Confirmed state visible');
select set_config('qa.mail',public.start_gateway_action('receipt',current_setting('qa.code'))->>'id',true);
do $$ begin
 begin perform public.start_gateway_action('receipt',current_setting('qa.code'));raise exception 'duplicate mail';exception when raise_exception then if sqlerrm<>'cooldown' then raise;end if;end;
end $$;
set local role service_role;
select public.finish_gateway_action(current_setting('qa.mail')::uuid,'accepted');
set local role authenticated;
select ok(public.payment_operations(array[current_setting('qa.code')])->current_setting('qa.code')#>>'{history,0,result}'='accepted','Receipt status visible');
select ok((select count(*) from public.console_audit('','payment_operations',0) where actor_email='monitor-owner@futureflipmultimedia.com')=4,'Owner actions audited');
select ok((select report->>'count'='1' and report->'totals'='[]'::jsonb
 from (select public.finance_list(jsonb_build_object('code',current_setting('qa.code')),1) report) q),
 'Sandbox payment is searchable and excluded from finance totals');
select * from finish();
rollback;
