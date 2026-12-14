begin;
create extension if not exists pgtap;
select plan(1);
do $$
declare
 actor uuid:=gen_random_uuid();
 buyer uuid:=gen_random_uuid();
 ev uuid:=gen_random_uuid();
 legacy uuid:=gen_random_uuid();
 pass uuid:=gen_random_uuid();
begin
 insert into auth.users(id,email,email_confirmed_at,raw_user_meta_data) values
 (actor,'admission-test@futureflipmultimedia.com',now(),'{"console_signup":true}'),(buyer,'admission-test@example.org',now(),'{}');
 insert into public.events(id,title,slug,starts_at,published_at,ticket_demo) values(ev,'Test','admission-qa',now(),now(),false);
 insert into public.orders(id,event_id,kind,email,amount_kes,status,quantity,ticket_code) values(legacy,ev,'ticket','group@example.org',30,'paid',2,'GROUP-TEST');
 insert into public.event_passes(id,event_id,member_id,email,tier_id,tier_name,price_sle,state,issued_at) values(pass,ev,buyer,'admission-test@example.org',gen_random_uuid(),'VIP',0,'issued',now());
 perform set_config('request.jwt.claim.sub',buyer::text,true);
 begin perform public.event_roster(ev);raise exception 'member roster';exception when others then if sqlerrm<>'forbidden' then raise;end if;end;
 if has_function_privilege('anon','public.event_roster(uuid)','execute') or has_function_privilege('authenticated','public.check_in_ticket(uuid,boolean)','execute') then raise exception 'permissions';end if;
 update public.console_profiles set role='sales' where id=actor;
 perform set_config('request.jwt.claim.sub',actor::text,true);
 begin perform public.event_admission(ev,'pass',pass,'checkin');raise exception 'sales';exception when others then if sqlerrm<>'forbidden' then raise;end if;end;
 update public.console_profiles set role='editor' where id=actor;
 if jsonb_array_length(public.event_roster(ev))<>2 then raise exception 'roster';end if;
 begin perform public.event_admission(ev,'pass',pass,'void','Holder request');raise exception 'editor void';exception when others then if sqlerrm<>'forbidden' then raise;end if;end;
 begin perform public.event_admission(gen_random_uuid(),'pass',pass,'checkin');raise exception 'wrong event';exception when others then if sqlerrm<>'unavailable' then raise;end if;end;
 update public.events set cancelled=true where id=ev;
 begin perform public.event_admission(ev,'order',legacy,'checkin');raise exception 'cancelled';exception when others then if sqlerrm<>'closed' then raise;end if;end;
 update public.events set cancelled=false where id=ev;
 perform public.event_admission(ev,'order',legacy,'checkin');
 begin perform public.event_admission(ev,'order',legacy,'checkin');raise exception 'duplicate';exception when others then if sqlerrm<>'unavailable' then raise;end if;end;
 update public.console_profiles set role='owner' where id=actor;
 perform public.event_admission(ev,'pass',pass,'void','Holder request');
 begin perform public.manage_event_pass(pass,'checkin');raise exception 'void';exception when others then if sqlerrm<>'unavailable' then raise;end if;end;
 if not exists(select from private.console_activity where actor_id=actor and subject_id=pass::text and 'voided_at'=any(fields)) then raise exception 'audit';end if;
end $$;
select pass('Unified attendance, role guards, cancellation, voids and duplicate protection');
select * from finish();
rollback;
