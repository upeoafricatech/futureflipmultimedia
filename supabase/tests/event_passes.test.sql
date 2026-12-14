begin;
-- Exercise the underlying domain rules in this transaction only. Finance tests cover the exposed permission boundary.
grant execute on function public.apply_event_pass(uuid,text) to authenticated;
-- Transaction-local grant isolates the original business rules. verified_forms tests real API permissions.
grant execute on function public.book_event_pass(uuid,uuid,numeric,text,text) to authenticated;
create extension if not exists pgtap;
select plan(1);
insert into auth.users(id,email,email_confirmed_at,raw_user_meta_data) values
 ('40000000-0000-4000-8000-000000001451','ticket-qa@example.org',now(),'{}'),
 ('40000000-0000-4000-8000-000000001452','ticket-other@example.org',now(),'{}'),
 ('40000000-0000-4000-8000-000000001453','ticket-qa@futureflipmultimedia.com',now(),'{"console_signup":true}');
update public.console_profiles set role='editor' where id='40000000-0000-4000-8000-000000001453';
insert into public.events(id,title,slug,starts_at,published_at,ticket_tiers)
 values('40000000-0000-4000-8000-000000001450','Test','ticket-qa-test',now()+interval '1 day',now(),
 '[{"id":"40000000-0000-4000-8000-000000001455","name":"VIP","limit":1,"price":50},{"id":"40000000-0000-4000-8000-000000001456","name":"Free","limit":4,"price":0}]');
update public.events set ticket_methods=array['Afrimoney'], ticket_demo=true where slug='ticket-qa-test';
set local role authenticated;
set local request.jwt.claim.sub='40000000-0000-4000-8000-000000001451';
do $$ begin
 begin perform public.book_event_pass('40000000-0000-4000-8000-000000001450','40000000-0000-4000-8000-000000001456',0);
 raise exception 'Demo issued'; exception when others then if sqlerrm<>'preview_only' then raise;end if;end;
end $$;
reset role;
update public.events set ticket_demo=false where slug='ticket-qa-test';
set local role authenticated;
do $$ declare
 ev uuid:='40000000-0000-4000-8000-000000001450';
 vip uuid:='40000000-0000-4000-8000-000000001455';
 free uuid:='40000000-0000-4000-8000-000000001456';
 code uuid;
begin
 begin perform public.book_event_pass(ev,vip,0);raise exception 'price spoof'; exception when others then if sqlerrm<>'changed' then raise;end if;end;
 begin perform public.book_event_pass(ev,vip,50,'test-1455','Cash');raise exception 'Unknown method';exception when others then if sqlerrm<>'method' then raise;end if;end;
 code:=public.book_event_pass(ev,vip,50,'test-1455','Afrimoney');
 if not exists(select from public.event_passes where id=code and payment_method='Afrimoney' and state='review' and issued_at is null) then raise exception 'Wrong paid state';end if;
 begin perform public.apply_event_pass(code,'approve');raise exception 'Member approval';exception when others then if sqlerrm<>'forbidden' then raise;end if;end;
 perform set_config('test.code',code::text,true);
 code:=public.book_event_pass(ev,free,0);
 if not exists(select from public.event_passes where id=code and state='issued') or public.book_event_pass(ev,free,0)<>code then raise exception 'Free or duplicate';end if;
end $$;
set local request.jwt.claim.sub='40000000-0000-4000-8000-000000001452';
do $$ begin
 if exists(select from public.event_passes)then raise exception 'Other member';end if;
 begin perform public.book_event_pass('40000000-0000-4000-8000-000000001450','40000000-0000-4000-8000-000000001455',50,'test-1456');raise exception 'Oversold';exception when others then if sqlerrm<>'sold_out' then raise;end if;end;
end $$;
set local request.jwt.claim.sub='40000000-0000-4000-8000-000000001453';
do $$ declare code uuid:=current_setting('test.code')::uuid;begin
 perform public.apply_event_pass(code,'approve');
 perform public.manage_event_pass(code,'checkin');
 begin perform public.manage_event_pass(code,'checkin');raise exception 'Re-entry';exception when others then if sqlerrm<>'unavailable' then raise;end if;end;
end $$;
reset role;
update public.event_passes set demo=true where event_id='40000000-0000-4000-8000-000000001450' and state='issued';
do $$ begin
 begin update public.event_passes set state='used' where event_id='40000000-0000-4000-8000-000000001450' and state='issued';
 raise exception 'Demo admitted'; exception when others then if sqlerrm<>'preview_only' then raise;end if;end;
end $$;
update public.event_passes set demo=false where event_id='40000000-0000-4000-8000-000000001450';
update public.events set title='Revised', starts_at=now()-interval '2 days' where slug='ticket-qa-test';
update public.events set title='Unpublished', published_at=null where slug='ticket-qa-test';
do $$ begin
 if exists(select from public.event_passes where event_id='40000000-0000-4000-8000-000000001450' and event_title<>'Revised')
 or has_table_privilege('authenticated','public.event_passes','delete') then raise exception 'Lost history'; end if;
 begin
 update public.event_passes set state='used' where event_id='40000000-0000-4000-8000-000000001450' and state='issued';
 raise exception 'Expired accepted';
 exception when others then if sqlerrm<>'closed' then raise;end if;end;
end $$;
select pass('Free admission, price checks, stock, ownership, payment approval and one-time entry');
select * from finish();
rollback;
