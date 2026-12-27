begin;
create extension if not exists pgtap;
select plan(9);
select ok(not has_function_privilege('anon','public.guest_history(text)','execute')
 and not has_function_privilege('authenticated','public.guest_access(text,jsonb)','execute')
 and not has_function_privilege('anon','public.guest_ticket(text,text,boolean,uuid,uuid,numeric,text,text)','execute')
 and not has_function_privilege('authenticated','public.guest_vote(text,uuid,uuid,int,text,text)','execute'),
 'Only the verified server flow can reach guest records');
select ok((select bool_and(relrowsecurity) from pg_class where oid in ('private.guests'::regclass,'private.guest_access'::regclass,'private.guest_samples'::regclass)), 'RLS protects guest data');
insert into auth.users(id,email,email_confirmed_at,raw_user_meta_data) values
 ('40000000-0000-4000-8000-000000001453','guest-qa@futureflipmultimedia.com',now(),'{"console_signup":true}');
update public.console_profiles set role='owner' where id='40000000-0000-4000-8000-000000001453';
set local request.jwt.claim.sub='40000000-0000-4000-8000-000000001453';
insert into public.events(id,title,slug,starts_at,published_at,ticket_tiers,ticket_methods,ticket_demo)
values ('40000000-0000-4000-8000-000000001450','Test','guest-ticket-qa',now()+interval '1 day',now(),
 '[{"id":"40000000-0000-4000-8000-000000001455","name":"VIP","limit":1,"price":50},{"id":"40000000-0000-4000-8000-000000001456","name":"Free","limit":4,"price":0}]',array['Afrimoney'],true);
do $$
declare req jsonb:='{"id":"40000000-0000-4000-8000-000000001451","email":"Guest@example.org","code":"digest","session":"token"}';
 e uuid:='40000000-0000-4000-8000-000000001450'; t uuid:='40000000-0000-4000-8000-000000001455'; pass uuid; sample uuid;
begin
 perform public.guest_access('request',req);
 if public.guest_access('request',req) is not null or public.guest_access('verify',req||'{"code":"wrong"}') is not null then raise exception 'rate limit or invalid code';end if;
 perform public.guest_access('verify',req);
 if public.guest_access('verify',req) is not null or public.guest_history('wrong') is not null then raise exception 'replay';end if;
 sample:=public.guest_ticket('token','Guest',true,e,t,50,null,'Afrimoney');
 if exists(select from public.event_passes where event_id=e) then raise exception 'demo used stock';end if;
 update public.events set ticket_demo=false where id=e;
 begin perform public.guest_ticket('token','Guest',false,e,t,0); raise exception 'price accepted';exception when raise_exception then if sqlerrm<>'changed' then raise;end if;end;
 pass:=public.guest_ticket('token','Guest',false,e,t,50,'reference','Afrimoney');
 if public.guest_notice('ticket',pass)->>'status' is distinct from 'review' then raise exception 'payment bypass';end if;
 perform public.finance_decide((select code from private.customer_payments where source_id=pass),0,'reject',0,'Check the reference',null);
 if public.guest_notice('ticket',pass)->>'status' is distinct from 'rejected' then raise exception 'missing declined order';end if;
 pass:=public.guest_ticket('token','Guest',false,e,t,50,'replacement','Afrimoney');
 perform public.finance_decide((select code from private.customer_payments where source_id=pass),0,'approve',5000,null,null);
 if public.guest_notice('ticket',pass)->>'status' is distinct from 'issued' then raise exception 'approval';end if;
 perform public.manage_event_pass(pass,'checkin');
 perform public.guest_ticket('token','Guest',false,e,'40000000-0000-4000-8000-000000001456',0);
 perform public.guest_access('logout',req);
 if public.guest_history('token') is not null then raise exception 'revocation';end if;
 update private.guest_access set created_at=now()-interval '2 minutes';
 req:=req||jsonb_build_object('id',gen_random_uuid(),'session','second');
 perform public.guest_access('request',req);
 perform public.guest_access('verify',req);
 if public.guest_history('second')#>>'{samples,0,id}' is distinct from sample::text or jsonb_array_length(public.guest_history('second')->'tickets') is distinct from 3 then raise exception 'recovery';end if;
end $$;
select ok(not exists(select from auth.users where email='guest@example.org'),'Ticket recovery requires no account');
insert into public.contestants(show_slug,season_id,stage_name,act_type,bio,photo_src,photo_alt,consent,published)
select slug,coalesce(published#>>'{winners,seasons,0,seasonId}',published#>>'{schedule,seasons,0,seasonId}')::uuid,'Guest QA','Rapper','Test','/images/dance-plus/hero-collage.png','Test',true,true from public.show_pages where slug='rap-rampage';
do $$
declare c public.contestants; r uuid; v uuid; cost int; member uuid:=gen_random_uuid();
begin
 select * into strict c from public.contestants where stage_name='Guest QA';
 foreach cost in array array[0,10] loop
 insert into public.voting_rounds(show_slug,season_id,season_label,title,opens_at,closes_at,fee,currency,instructions,published)
 values(c.show_slug,c.season_id,'QA','QA',now()-interval '1 hour',now()+interval '1 day',cost,'SLE',case when cost=0 then '' else 'Pay' end,true) returning id into r;
 insert into public.round_contestants values(r,c.id);
 v:=public.guest_vote('second',r,c.id,1,'Cash','test')::uuid;
 if cost>0 then
 if public.guest_notice('vote',v)->>'status' is distinct from 'pending' then raise exception 'premature count'; end if;
 perform public.finance_decide((select code from private.customer_payments where source_id=v),0,'reject',0,'Please correct',null);
 if public.guest_vote('second',r,c.id,1,'Cash','corrected')::uuid is distinct from v then raise exception 'ballot replaced';end if;
 perform public.finance_decide((select code from private.customer_payments where source_id=v),2,'approve',1000,null,null);
 end if;
 if public.guest_notice('vote',v)->>'status' is distinct from 'counted' then raise exception 'missing vote';end if;
 if cost=0 then begin perform public.guest_vote('second',r,c.id,1,'Cash','other');raise exception 'duplicate';exception when raise_exception then if sqlerrm<>'You have already voted in this round.' then raise;end if;end; end if;
 end loop;
 insert into auth.users(id,email,email_confirmed_at,raw_user_meta_data) values(member,'guest@example.org',now(),'{}');
 begin insert into public.votes(round_id,contestant_id,voter_id,status) values(r,c.id,member,'counted');raise exception 'member duplicate';exception when raise_exception then if sqlerrm<>'This email has already voted in this round.' then raise;end if;end;
end $$;
select ok(jsonb_array_length(public.guest_history('second')->'votes')=2,'Guest history includes counted free and reviewed paid votes');
do $$
declare req jsonb:=jsonb_build_object('id',gen_random_uuid(),'email','other@example.org','code','secret','session','isolated');
begin
 perform public.guest_access('request',req);
 for n in 1..5 loop perform public.guest_access('verify',req||'{"code":"invalid"}');end loop;
 if public.guest_access('verify',req) is not null then raise exception 'unlimited verification';end if;
 req:=req||jsonb_build_object('id',gen_random_uuid(),'email','another@example.org');
 perform public.guest_access('request',req);
 perform public.guest_access('verify',req);
 if public.guest_history('isolated')->'tickets' is distinct from '[]'::jsonb or public.guest_history('isolated')->'votes' is distinct from '[]'::jsonb then raise exception 'cross guest data';end if;
 req:=req||jsonb_build_object('id',gen_random_uuid(),'email','expired@example.org','session','expired');
 perform public.guest_access('request',req);
 update private.guest_access set expires_at=now()-interval '1 second' where email='expired@example.org';
 if public.guest_access('verify',req) is not null then raise exception 'expired code';end if;
end $$;
select ok(jsonb_array_length(public.guest_payments('second'))=3 and
 (select sum((p->>'minor')::int) from jsonb_array_elements(public.guest_payments('second')) p where p->>'status'='paid')=6000,'Paid vote and ticket counted once, free and demo excluded');
select ok((select bool_and(jsonb_array_length(public.guest_payments('second',p->>'code'))=case when p->>'status'='paid' then 1 else 0 end) from jsonb_array_elements(public.guest_payments('second')) p),'Receipts only for settled orders');
select ok(public.guest_payments('isolated')='[]' and public.guest_payments('token') is null,'Guest sessions isolated and revocable');
do $$ declare p private.customer_payments; begin
 select * into strict p from private.customer_payments where kind='vote' and guest and reference='corrected';
 perform public.finance_decide(p.code,jsonb_array_length(p.history),'refund',1000,'Vote returned','vote-qa');
 if public.guest_payments('second',p.code)->0->>'status' is distinct from 'refunded'
 or (select status from public.votes where id=p.source_id)<>'refunded' then raise exception 'vote refund failed';end if;
end $$;
update private.guest_access set expires_at=now()-interval '1 second';
select ok(public.guest_payments('second') is null,'Expired session blocks guest payments');
select ok(public.guest_history('second') is null,'Expired sessions cannot retrieve records');
select * from finish();
rollback;
