begin;
create extension if not exists pgtap;
select plan(7);
update public.billing_methods set enabled=true where id='orange_sandbox';


select ok((select relrowsecurity from pg_class where oid='private.hosted_checkouts'::regclass)
 and not has_function_privilege('authenticated','public.resolve_hosted(uuid,text,text,bigint,text,text)','execute')
 and not has_function_privilege('anon','public.begin_hosted(uuid,text,text,jsonb)','execute'),'Provider actions restricted to server');
set local futureflip.isolated_sandbox='on';
select ok(not public.hosted_enabled('live'),'Isolated database refuses live checkout');
insert into auth.users(id,email,email_confirmed_at,raw_user_meta_data) values
('bf140000-0000-4000-8000-000000000003','learner@example.org',now(),'{}');
insert into public.masterclasses(id,title,topic,summary,format,session_url,fee,currency,instructions,status)
values ('bf140000-0000-4000-8000-000000000004','Camera basics','photography','Test','recorded','https://www.youtube.com/watch?v=JliTptW6Sl0',15,'SLE','Pay','open');
insert into public.enrollments(id,class_id,member_id,email,member_name,amount,currency,status)
values ('bf140000-0000-4000-8000-000000000005','bf140000-0000-4000-8000-000000000004','bf140000-0000-4000-8000-000000000003','learner@example.org','Test',15,'SLE','pending');
insert into public.events(id,title,slug,starts_at,published_at,ticket_tiers,ticket_methods,ticket_demo)
values ('40000000-0000-4000-8000-000000001450','Test','hosted-qa',now()+interval '1 day',now(),
 '[{"id":"40000000-0000-4000-8000-000000001455","name":"VIP","limit":2,"price":50}]',array['Cash'],false);
select ok((select relrowsecurity from pg_class where oid='private.orange_sessions'::regclass)
 and not has_table_privilege('authenticated','private.orange_sessions','select')
 and not has_function_privilege('anon','public.orange_session(uuid,text,text)','execute'),'Orange tokens are restricted to server operations');

do $$ declare old_tiers jsonb; event uuid:='40000000-0000-4000-8000-000000001450';
begin
 select ticket_tiers into old_tiers from public.events where id=event;
 begin
   update public.events set ticket_tiers=old_tiers #- '{0,limit}' where id=event;
   raise exception 'Missing capacity accepted';
 exception when raise_exception then if sqlerrm <> 'Specify a price and ticket limit' then raise; end if; end;
 begin
   update public.events set ticket_tiers=jsonb_set(old_tiers,'{0,limit}','null') where id=event;
   raise exception 'Unlimited paid tier accepted';
 exception when raise_exception then if sqlerrm <> 'Invalid ticket quantity' then raise; end if; end;
 update public.events set ticket_tiers=jsonb_set(jsonb_set(old_tiers,'{0,limit}','null'),'{0,price}','0') where id=event;
 update public.events set ticket_tiers=old_tiers where id=event;
end $$;
do $$ declare req jsonb:='{"id":"40000000-0000-4000-8000-000000001451","email":"Guest@example.org","code":"digest","session":"token"}';
begin perform public.guest_access('request',req);perform public.guest_access('verify',req);end $$;
insert into public.contestants(id,show_slug,season_id,stage_name,act_type,bio,photo_src,photo_alt,consent,published)
select '40000000-0000-4000-8000-000000001452',slug,coalesce(published#>>'{winners,seasons,0,seasonId}',published#>>'{schedule,seasons,0,seasonId}')::uuid,'Artist QA','Rapper','Test','/images/dance-plus/hero-collage.png','Test',true,true from public.show_pages where slug='rap-rampage';
insert into public.voting_rounds(id,show_slug,season_id,season_label,title,opens_at,closes_at,fee,currency,instructions,published)
select '40000000-0000-4000-8000-000000001454',show_slug,season_id,'QA','Test round',now()-interval '1 hour',now()+interval '1 day',10,'SLE','Pay',true from public.contestants where stage_name='Artist QA';
insert into public.round_contestants values('40000000-0000-4000-8000-000000001454','40000000-0000-4000-8000-000000001452');

set local role service_role;
do $$ declare
 m uuid:='bf140000-0000-4000-8000-000000000003'; uid uuid; tok text;
 order_data jsonb; h jsonb; attempt uuid; sid text; price bigint; reply jsonb;
begin
 foreach order_data in array array[
 '{"provider":"Orange Web","kind":"vote","target":"40000000-0000-4000-8000-000000001454","pick":"40000000-0000-4000-8000-000000001452","revision":1,"minor":1000}'::jsonb,
 '{"provider":"Orange Web","kind":"class","target":"bf140000-0000-4000-8000-000000000005","minor":1500}'::jsonb,
 '{"provider":"Orange Web","kind":"ticket","target":"40000000-0000-4000-8000-000000001450","tier":"40000000-0000-4000-8000-000000001455","price":50,"minor":5000,"holder":"Guest"}'::jsonb
 ] loop
 foreach tok in array array['token',null] loop
 uid:=case when tok is null then m end;
 if tok is not null and order_data->>'kind'='class' then
  begin perform public.begin_hosted(uid,tok,'sandbox',order_data);raise exception 'guest class';exception when raise_exception then if sqlerrm<>'product' then raise;end if;end;
  continue;
 end if;
 h:=public.begin_hosted(uid,tok,'sandbox',order_data);attempt:=(h->>'id')::uuid;
 price:=(h->>'minor')::bigint;sid:='om-'||attempt;
 if h<>public.begin_hosted(uid,tok,'sandbox',order_data) then raise exception 'duplicate';end if;
 if public.hosted_history(case when uid is null then m end,case when tok is null then 'token' end,attempt)<>'[]'::jsonb then raise exception 'cross-account';end if;
 if not (public.orange_session(attempt,'claim')->>'claimed')::boolean then raise exception 'claim';end if;
perform public.orange_session(attempt,'bind',repeat('x',48));
 begin perform public.resolve_hosted(attempt,'sandbox',sid,1,'completed');raise exception 'amount';exception when raise_exception then if sqlerrm<>'mismatch' then raise;end if;end;
 begin perform public.resolve_hosted(attempt,'sandbox',sid||'x',price,'completed');raise exception 'binding';exception when raise_exception then if sqlerrm<>'mismatch' then raise;end if;end;
 perform public.resolve_hosted(attempt,'sandbox',sid,price,'expired');
 h:=public.begin_hosted(uid,tok,'sandbox',order_data);
 if (h->>'id')::uuid=attempt then raise exception 'reuse expired';end if;
 attempt:=(h->>'id')::uuid;sid:='om-'||attempt;
 perform public.resolve_hosted(attempt,'sandbox',sid,price,'pending');
 reply:=public.resolve_hosted(attempt,'sandbox',sid,price,'completed',sid);
 if reply->>'email' is null or reply->>'state'<>'completed' then raise exception 'missing notice';end if;
 if public.resolve_hosted(attempt,'sandbox',sid,price,'completed',sid)?'email' then raise exception 'double delivery';end if;
 end loop;
 end loop;
end $$;
reset role;
select ok((select count(*) from public.votes where status='counted' and round_id='40000000-0000-4000-8000-000000001454')=2
 and exists(select from public.enrollments where status='confirmed' and id='bf140000-0000-4000-8000-000000000005'),'Votes and access fulfilled exactly once');
select ok((select count(*) from public.event_passes where event_id='40000000-0000-4000-8000-000000001450' and state='issued' and demo)=2 and not public.hosted_pending('sandbox'),'Both test tickets are previews');
-- A late payment must not change the tally or block result publication.
insert into auth.users(id,email,email_confirmed_at,raw_user_meta_data) values
('bf140000-0000-4000-8000-000000000009','late@example.org',now(),'{}');
do $$ declare m uuid:='bf140000-0000-4000-8000-000000000009';
 payload jsonb:='{"provider":"Orange Web","kind":"vote","target":"40000000-0000-4000-8000-000000001454","pick":"40000000-0000-4000-8000-000000001452","revision":1,"minor":1000}'; a uuid;
begin
 begin
  perform public.begin_hosted(m,null,'sandbox','{"provider":"Orange Web","kind":"ticket","target":"40000000-0000-4000-8000-000000001450","tier":"40000000-0000-4000-8000-000000001455","price":50,"minor":5000}');
  raise exception 'Third ticket issued beyond capacity';
 exception when raise_exception then if sqlerrm<>'sold_out' then raise;end if;end;
 begin
  update public.events set ticket_tiers=jsonb_set(ticket_tiers,'{0,limit}','1') where id='40000000-0000-4000-8000-000000001450';
  raise exception 'Limit reduced below sales';
 exception when raise_exception then if sqlerrm<>'Ticket quantity is below existing reservations' then raise;end if;end;
 a:=(public.begin_hosted(m,null,'sandbox',payload)->>'id')::uuid;
 perform public.abandon_hosted(m,null,a);
 a:=(public.begin_hosted(m,null,'sandbox',payload)->>'id')::uuid;
 perform public.resolve_hosted(a,'sandbox','om-'||a,1000,'pending');
 begin perform public.abandon_hosted(m,null,a);raise exception 'bound';exception when no_data_found then null;end;
 update public.voting_rounds set closes_at=now()-interval '1 second' where id=(payload->>'target')::uuid;
 perform public.resolve_hosted(a,'sandbox','om-'||a,1000,'completed');
end $$;
select ok(exists(select from public.votes where voter_id='bf140000-0000-4000-8000-000000000009' and status='unfulfilled'),'Late payment is excluded from the tally');
select ok(exists(select from private.finance_rows where owner_id='bf140000-0000-4000-8000-000000000009' and status='pending' and mismatch),'Late payment flagged for reconciliation');
select * from finish();
rollback;
