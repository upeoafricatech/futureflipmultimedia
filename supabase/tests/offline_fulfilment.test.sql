begin;
set local lock_timeout='2s';
create extension if not exists pgtap;
select plan(1);
do $test$
declare
   m uuid;
   staff uuid:=gen_random_uuid();
   ev uuid:=gen_random_uuid();
   tier uuid:=gen_random_uuid();
   cid uuid:=gen_random_uuid();
   eid uuid;
   tid uuid;
   pay private.customer_payments;
   before_locked boolean;
   after_open boolean;
   issued boolean;
begin
  m:=gen_random_uuid();
  insert into auth.users(id,email,email_confirmed_at,raw_user_meta_data)
    values(m,'qa-'||m||'@example.org',now(),'{}');
  insert into auth.users(id,email,email_confirmed_at,raw_user_meta_data)
    values(staff,'qa-'||staff||'@futureflipmultimedia.com',now(),'{"console_signup":true}');
  update public.console_profiles set role='owner' where id=staff;
  perform set_config('request.jwt.claim.sub',staff::text,true);
  perform public.save_offline_options('{"Orange Money":{"enabled":true,"instructions":"QA only"},"Afrimoney":{"enabled":false,"instructions":""},"Cash":{"enabled":true,"instructions":"QA only"}}');
  insert into public.events(id,title,slug,starts_at,published_at,ticket_tiers,ticket_methods)
    values(ev,'QA offline ticket','qa-'||ev,now()+interval '1 day',now(),jsonb_build_array(jsonb_build_object('id',tier,'name','QA','limit',1,'price',30)),array['Monime']);
  insert into public.masterclasses(id,title,topic,summary,format,session_url,fee,currency,instructions,status)
    values(cid,'QA offline class','photography','Test','recorded','https://www.youtube.com/watch?v=JliTptW6Sl0',15,'SLE','QA','open');
  tid:=public.verified_member_form(m,'book_event_pass',
    jsonb_build_object('p_event',ev,'p_tier',tier,'p_price',30,'p_method','Orange Money','p_reference','QA-'||ev))::uuid;
  perform public.verified_member_form(m,'enroll_class',
    jsonb_build_object('p_class',cid,'p_revision',1));
  select id into strict eid from public.enrollments where class_id=cid and member_id=m;
  perform public.verified_member_form(m,'submit_class_payment',
    jsonb_build_object('p_id',eid,'p_method','Cash','p_reference','QA-'||cid));
  perform set_config('request.jwt.claim.sub',m::text,true);

  select x#>>'{lessons,0,videoId}' is null into strict before_locked
    from jsonb_array_elements(public.learning_dashboard()) x where x->>'id'=cid::text;
  if not before_locked or not exists(select from public.event_passes where id=tid and state='review') then
    raise exception 'premature access';
  end if;
  perform set_config('request.jwt.claim.sub',staff::text,true);

  for pay in select * from private.customer_payments where source_id in (tid,eid) loop
    perform public.finance_decide(pay.code,jsonb_array_length(pay.history),'approve',case when pay.kind='class' then 1500 else 3000 end,'','');
  end loop;
  perform set_config('request.jwt.claim.sub',m::text,true);

  select x#>>'{lessons,0,videoId}'='JliTptW6Sl0' into strict after_open
    from jsonb_array_elements(public.learning_dashboard()) x where x->>'id'=cid::text;
  select exists(select from public.event_passes where id=tid and member_id=m and state='issued' and issued_at is not null) into issued;
  if not issued or after_open is not true or (select count(*) from private.customer_payments where source_id in(tid,eid) and status='paid')<>2 then
    raise exception 'fulfilment failed'; end if;
end $test$;
select pass('Offline approval issues a ticket and unlocks paid lessons only after review');
select * from finish();
rollback;
