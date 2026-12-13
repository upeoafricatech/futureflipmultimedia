begin;
create extension if not exists pgtap;
select plan(1);


do $$ declare signature text; begin
 foreach signature in array array['submit_public_form(text,text,text,text,text,boolean)','enroll_class(uuid,integer)','submit_class_payment(uuid,text,text)','cast_vote(uuid,uuid,integer,text,text)','book_event_pass(uuid,uuid,numeric,text,text)','my_email_updates(boolean)','verified_member_form(uuid,text,jsonb)'] loop
 if has_function_privilege('anon','public.'||signature,'execute') or has_function_privilege('authenticated','public.'||signature,'execute') then raise exception 'Direct access %',signature; end if;
 end loop;
end $$;
insert into auth.users(id,email,email_confirmed_at,raw_user_meta_data) values ('40000000-0000-4000-8000-000000001930','form-qa@example.org',now(),'{}');
insert into public.masterclasses(id,title,topic,summary,format,session_url,fee,currency,instructions,status,capacity) values
('20000000-0000-4000-8000-000000000001','QA','photography','QA','recorded','https://youtu.be/JliTptW6Sl0',1,'SLE','test','open',1),
('20000000-0000-4000-8000-000000000002','QA','photography','QA','recorded','https://youtu.be/JliTptW6Sl0',0,'SLE','','open',1);
insert into public.events(id,title,slug,starts_at,published_at,ticket_tiers)
 values('40000000-0000-4000-8000-000000001450','Test','ticket-qa-test',now()+interval '1 day',now(),
 '[{"id":"40000000-0000-4000-8000-000000001455","name":"VIP","limit":1,"price":50},{"id":"40000000-0000-4000-8000-000000001456","name":"Free","limit":4,"price":0}]');

insert into auth.users(id,email,email_confirmed_at,raw_user_meta_data) values ('30000000-0000-4000-8000-000000000003','vote@futureflipmultimedia.com',now(),'{"console_signup":true}'),('30000000-0000-4000-8000-000000000004','voter@example.org',now(),'{}');
update public.console_profiles set role='editor' where id='30000000-0000-4000-8000-000000000003';
select set_config('request.jwt.claim.sub','30000000-0000-4000-8000-000000000003',true);
set local role authenticated;
insert into public.contestants(show_slug,season_id,stage_name,act_type,bio,photo_src,photo_alt,consent,published)
select slug,coalesce(published#>>'{winners,seasons,0,seasonId}',published#>>'{schedule,seasons,0,seasonId}')::uuid,'Vote QA '||n,case when slug='dance-plus' then 'Team' else 'Rapper' end,'Test','/images/dance-plus/hero-collage.png','Test',true,true from public.show_pages cross join generate_series(1,2)n;
do $$ declare s record; r uuid; begin
 for s in select show_slug,season_id,array_agg(id) ids from public.contestants where stage_name like 'Vote QA %' group by 1,2 loop
 r:=public.save_voting_round(null,0,s.show_slug,s.season_id,'Vote test',now()-interval '1 hour',now()+interval '1 hour',case when s.show_slug='dance-plus' then 1 else 0 end,'SLE',case when s.show_slug='dance-plus' then 'QA' else '' end,true,s.ids);
 perform set_config('test.'||replace(s.show_slug,'-','_'),r::text,true);
 end loop;end $$;
reset role;
set local role service_role;
do $$ declare a uuid; begin
 select id into a from public.contestants where stage_name='Vote QA 1' and show_slug='rap-rampage';
 if public.verified_member_form('40000000-0000-4000-8000-000000001930','cast_vote',jsonb_build_object('p_round',current_setting('test.rap_rampage'),'p_contestant',a,'p_revision',1)) is distinct from 'counted' then raise exception 'Vote';end if;
end $$;
select public.verified_member_form('40000000-0000-4000-8000-000000001930','enroll_class','{"p_class":"20000000-0000-4000-8000-000000000001","p_revision":1}');
select public.verified_member_form('40000000-0000-4000-8000-000000001930','submit_class_payment',jsonb_build_object('p_id',id,'p_method','Cash','p_reference','QA123')) from public.enrollments where class_id='20000000-0000-4000-8000-000000000001';
select public.verified_member_form('40000000-0000-4000-8000-000000001930','book_event_pass','{"p_event":"40000000-0000-4000-8000-000000001450","p_tier":"40000000-0000-4000-8000-000000001456","p_price":0}');
select public.submit_public_form('form-qa@example.org','','','','',true);
select public.verified_member_form('40000000-0000-4000-8000-000000001930','my_email_updates','{"p_enabled":false}');
set local role authenticated;
set local request.jwt.claim.sub='40000000-0000-4000-8000-000000001930';
do $$ begin if public.current_email_updates() then raise exception 'Expected opt-out';end if;end $$;
reset role;


select pass('Server-only writes for member and public forms');
select * from finish();
rollback;
