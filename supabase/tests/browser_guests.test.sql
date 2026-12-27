begin;
create extension if not exists pgtap;
select plan(5);
set local futureflip.isolated_sandbox='on';
update public.billing_methods set enabled=true where id='monime_sandbox';
select ok(not has_function_privilege('anon','public.guest_group_ticket(text,text,boolean,uuid,uuid,numeric,text,text,integer)','execute')
 and not has_function_privilege('authenticated','public.guest_group_ticket(text,text,boolean,uuid,uuid,numeric,text,text,integer)','execute'),
 'Group reservations are server only');
insert into auth.users(id,email,email_confirmed_at,raw_user_meta_data)
values ('10000000-0000-4000-8000-000000000001','group@example.org',now(),'{}');
insert into public.events(id,title,slug,starts_at,published_at,ticket_tiers,ticket_methods,ticket_demo)
values ('10000000-0000-4000-8000-000000000002','Group QA','group-qa',now()+interval '1 day',now(),
 '[{"id":"10000000-0000-4000-8000-000000000003","name":"VIP","limit":5,"price":10.25}]',array['Cash'],false);
insert into public.contestants(id,show_slug,season_id,stage_name,act_type,bio,photo_src,photo_alt,consent,published)
select '10000000-0000-4000-8000-000000000004',slug,coalesce(published#>>'{winners,seasons,0,seasonId}',published#>>'{schedule,seasons,0,seasonId}')::uuid,'Group QA','Rapper','Test','/images/dance-plus/hero-collage.png','Test',true,true from public.show_pages where slug='rap-rampage';
insert into public.voting_rounds(id,show_slug,season_id,season_label,title,opens_at,closes_at,fee,currency,instructions,published)
select '10000000-0000-4000-8000-000000000005',show_slug,season_id,'QA','Test round',now()-interval '1 hour',now()+interval '1 day',10,'SLE','Pay',true from public.contestants where id='10000000-0000-4000-8000-000000000004';
insert into public.round_contestants values('10000000-0000-4000-8000-000000000005','10000000-0000-4000-8000-000000000004');
set local role service_role;
do $$
declare
 tok text:=repeat('a',64); other_token text:=repeat('b',64);
 m uuid:='10000000-0000-4000-8000-000000000001';
 e uuid:='10000000-0000-4000-8000-000000000002';
 t uuid:='10000000-0000-4000-8000-000000000003';
 r uuid:='10000000-0000-4000-8000-000000000005';
 c uuid:='10000000-0000-4000-8000-000000000004';
 h jsonb; item jsonb; attempt uuid; sid text; buyer text;
begin
 foreach buyer in array array[tok,other_token] loop
  if public.guest_access('browser',jsonb_build_object('session',buyer,'bucket',repeat('c',64))) is distinct from 'true'::jsonb then raise exception 'browser';end if;
 end loop;
 if public.guest_access('request',jsonb_build_object('email',public.guest_history(tok)->>'email')) is not null then raise exception 'email recovery';end if;
 perform public.guest_group_ticket(tok,'Guest',false,e,t,10.25,'Group ref','Cash',3);
 if public.guest_history(other_token)->'tickets' is distinct from '[]'::jsonb then raise exception 'leak';end if;
 begin
  perform public.guest_group_ticket(other_token,'Guest',false,e,t,10.25,'Too many','Cash',3);
  raise exception 'overbooked';
 exception when raise_exception then if sqlerrm<>'sold_out' then raise;end if;end;
 item:=jsonb_build_object('kind','ticket','target',e,'tier',t,'price',10.25,'quantity',2,'minor',1025);
 begin
  perform public.begin_hosted(m,null,'sandbox',item);
  raise exception 'undercharged';
 exception when raise_exception then if sqlerrm<>'changed' then raise;end if;end;
 h:=public.begin_hosted(m,null,'sandbox',item||'{"minor":2050}');
 if h->>'minor'<>'2050' then raise exception 'wrong total';end if;
 foreach buyer in array array[tok,null] loop
  item:=jsonb_build_object('kind','vote','target',r,'pick',c,'revision',1,'minor',1000);
  for i in 1..2 loop
   h:=public.begin_hosted(case when buyer is null then m end,buyer,'sandbox',item);
   attempt:=(h->>'id')::uuid;sid:='qa-'||attempt;
   if h<>public.begin_hosted(case when buyer is null then m end,buyer,'sandbox',item) then raise exception 'duplicate pending';end if;
   perform public.resolve_hosted(attempt,'sandbox',sid,1000,'pending');
   perform public.resolve_hosted(attempt,'sandbox',sid,1000,'completed',sid);
   perform public.resolve_hosted(attempt,'sandbox',sid,1000,'completed',sid);
  end loop;
 end loop;
end $$;
reset role;
select ok((select reserved from public.ticket_availability('10000000-0000-4000-8000-000000000002'))=5,'Stock counts people');
select ok((select amount_minor from private.customer_payments where reference='Group ref')=3075,'Manual review uses the group total');
select ok((select count(*) from public.votes where round_id='10000000-0000-4000-8000-000000000005' and status='counted')=4,'Two paid votes per buyer despite callback retries');
select ok(jsonb_array_length(public.guest_history(repeat('a',64))->'votes')=2 and public.guest_history(repeat('b',64))->'votes'='[]'::jsonb,'Browser history is isolated');
select * from finish();
rollback;
