begin;
create extension if not exists pgtap;
select plan(1);
insert into auth.users(id,email,email_confirmed_at,raw_user_meta_data) values
 ('30000000-0000-4000-8000-000000000033','reviewer@futureflipmultimedia.com',now(),'{"console_signup":true}'),
 ('30000000-0000-4000-8000-000000000034','artist@example.org',now(),'{}'),
 ('30000000-0000-4000-8000-000000000035','other@example.org',now(),'{}');
update public.console_profiles set role='editor' where id='30000000-0000-4000-8000-000000000033';
do $$ declare
 m uuid:='30000000-0000-4000-8000-000000000034';
 staff uuid:='30000000-0000-4000-8000-000000000033';
 r uuid:=gen_random_uuid();v uuid;cert uuid;cid uuid:=gen_random_uuid();eid uuid:=gen_random_uuid();
begin
 insert into public.masterclasses(id,title,topic,summary,format,session_url,fee,currency,instructions,status)
 values(cid,'Test certificate','photography','Test','recorded','https://www.youtube.com/watch?v=JliTptW6Sl0',0,'SLE','','open');
 insert into public.enrollments(id,class_id,member_id,email,member_name,amount,currency,status) values(eid,cid,m,'artist@example.org','Tester',0,'SLE','confirmed');
 perform set_config('request.jwt.claim.sub',staff::text,true);
 begin perform public.manage_award(eid,true);raise exception 'premature';exception when raise_exception then if sqlerrm<>'Certificate unavailable' then raise;end if;end;
 update private.learning_records set earned_at=now() where enrollment_id=eid;
 if public.certificate_register('ARTIST@example.org','pending',1,eid)#>>'{rows,0,name}' is distinct from 'Tester' then raise exception 'missing eligible learner';end if;
 perform public.manage_award(eid,true);
 select code into cert from public.certificates where id=eid;
 if public.certificate_register(cert::text,'issued')#>>'{rows,0,code}' is distinct from cert::text then raise exception 'missing issued certificate';end if;
 if public.verify_award(cert) is null then raise exception 'missing certificate';end if;
 perform public.manage_award(eid,false);
 if public.certificate_register('','revoked',1,eid)#>>'{counts,revoked}' is distinct from '1' then raise exception 'missing revoked certificate';end if;
 perform set_config('request.jwt.claim.sub',m::text,true);
 begin perform public.certificate_register();raise exception 'member read register';exception when insufficient_privilege then null;end;
 perform set_config('request.jwt.claim.sub',staff::text,true);
 if public.verify_award(cert) is not null then raise exception 'revoked';end if;
 insert into public.audition_calls(id,show_slug,season_id,title,brief,deadline) values(r,'dance-plus',gen_random_uuid(),'Test','Test entry',now()+interval '1 day');
 perform set_config('request.jwt.claim.sub',m::text,true);
 perform public.audition_action(r,'apply','{"name":"Artist","statement":"Test introduction","video":"JliTptW6Sl0","consent":"yes"}');
 select id into v from public.audition_entries where call_id=r;
 begin perform public.audition_action(v,'selected','{}');raise exception 'self selected';exception when insufficient_privilege then null;end;
 perform set_config('request.jwt.claim.sub',staff::text,true);
 perform public.audition_action(v,'shortlisted','{"previous":"submitted"}');
 perform public.audition_action(v,'invited',jsonb_build_object('previous','shortlisted','at',now()+interval '1 day','details','Test venue'));
 perform public.audition_action(v,'selected','{"previous":"invited"}');
 insert into public.events(id,title,slug,starts_at,published_at,ticket_demo) values(r,'QA schedule','qa-schedule',now()+interval '10 minutes',now(),false);
 insert into public.schedule_reminders(member_id,kind,target,minutes) values(m,'event',r,15);
 insert into public.reminder_channels values(m,true);
 insert into public.reminder_devices values('https://fcm.googleapis.com/test',m);
 if jsonb_array_length(public.claim_reminders(true,true))<>2 or jsonb_array_length(public.claim_reminders(true,true))<>0 then raise exception 'delivery';end if;
 update public.events set starts_at=now()+interval '12 minutes',cancelled=true where id=r;
 if jsonb_array_length(public.claim_reminders(true,true))<>0 then raise exception 'cancelled';end if;
 if has_function_privilege('authenticated','public.claim_reminders(boolean,boolean)','execute') then raise exception 'worker';end if;
end $$;
set local role authenticated;
select set_config('request.jwt.claim.sub','30000000-0000-4000-8000-000000000035',true);
do $$begin if exists(select from public.audition_entries) or exists(select from public.reminder_devices) or jsonb_array_length(public.completion_awards(false))>0 then raise exception 'isolation';end if;end$$;
reset role;
select pass('Member awards, audition transitions, isolation and reminder claims');
select * from finish();
rollback;
