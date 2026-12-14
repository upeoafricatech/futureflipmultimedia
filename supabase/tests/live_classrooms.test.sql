begin;
create extension if not exists pgtap;
select plan(3);
select ok(not has_function_privilege('anon','public.live_schedule(uuid,boolean)','execute') and
 not has_function_privilege('authenticated','public.record_live_report(uuid,jsonb)','execute'),'No anonymous schedule or self-credited attendance');
select ok(not has_table_privilege('authenticated','private.live_classes','select,insert,update,delete') and
 not has_table_privilege('authenticated','private.live_learners','select,insert,update,delete'),'No direct session access');
do $$ declare
 editor uuid:=gen_random_uuid(); a uuid:=gen_random_uuid(); b uuid:=gen_random_uuid();
 c uuid:=gen_random_uuid(); s uuid; f uuid; person uuid; stamp bigint:=floor(extract(epoch from now()))::bigint;
 rows jsonb;
begin
 insert into auth.users(id,email,email_confirmed_at,raw_user_meta_data) values
 (editor,'qa-live@futureflipmultimedia.com',now(),'{}'),(a,'qa-live-a@example.org',now(),'{}'),(b,'qa-live-b@example.org',now(),'{}');
 insert into public.console_profiles(id,email,role) values(editor,'qa-live@futureflipmultimedia.com','editor') on conflict(id) do update set role='editor';
 perform set_config('request.jwt.claim.sub',editor::text,true);
 insert into public.masterclasses(id,title,topic,summary,format,session_url,fee,currency,status,starts_at,course_details)
 values(c,'QA','camera-basics','Test','live','https://www.futureflipmultimedia.com/dashboard/classes',0,'SLE','open',now()-interval '10 minutes','{"minutes":45}');
 perform public.plan_live_class(c,'Discussion',now()+interval '1 day',30,2);
 if jsonb_array_length(public.live_schedule(c,true))<>3 then raise exception 'schedule';end if;
 select id into strict s from private.live_classes where primary_slot and class_id=c;
 select id into f from private.live_classes where class_id=c and not primary_slot limit 1;
 begin perform public.live_access(f,'host');raise exception 'early';exception when raise_exception then if sqlerrm<>'Room unavailable' then raise;end if;end;
 perform public.live_access(f,'cancel');
 perform public.live_access(s,'host');
 insert into public.enrollments(class_id,member_id,email,member_name,amount,currency,status) values(c,a,'qa-live-a@example.org','QA',0,'SLE','confirmed');
 perform set_config('request.jwt.claim.sub',a::text,true);
 begin perform public.live_access(s,'join');raise exception 'unopened';exception when raise_exception then if sqlerrm<>'Room unavailable' then raise;end if;end;
 perform set_config('request.jwt.claim.sub',editor::text,true);
 perform public.live_access(s,'open');
 update private.live_classes set opened_at=now()-interval '9 minutes' where id=s;
 perform set_config('request.jwt.claim.sub',b::text,true);
 if public.live_schedule(c,false)<>'[]'::jsonb then raise exception 'leak';end if;
 begin perform public.live_access(s,'join');raise exception 'unenrolled';exception when raise_exception then if sqlerrm<>'Confirmed member required' then raise;end if;end;
 perform set_config('request.jwt.claim.sub',a::text,true);
 begin perform public.live_access(s,'host');raise exception 'staff escalation';exception when raise_exception then if sqlerrm<>'Room unavailable' then raise;end if;end;
 person:=(public.live_access(s,'join')->>'person')::uuid;
 if person=a or public.live_schedule(c,false)#>>'{0,seconds}' is distinct from '0' then raise exception 'false attendance';end if;
 rows:=jsonb_build_array(jsonb_build_object('person',person,'arrived',stamp-300,'departed',stamp-100),
 jsonb_build_object('person',person,'arrived',stamp-150,'departed',stamp-50));
 perform public.record_live_report(s,rows);
 perform public.record_live_report(s,rows);
 if public.live_schedule(c,false)#>>'{0,seconds}' is distinct from '250' then raise exception 'overlap';end if;
 if exists(select from public.revoked_live_seats(a,null,null)) then raise exception 'valid seat revoked';end if;
 update public.enrollments set status='refunded' where class_id=c;
 if not exists(select from public.revoked_live_seats(a,null,null) r where r.session_id=s and r.participant=person) then raise exception 'revocation missing';end if;
 begin perform public.live_access(s,'join');raise exception 'refund';exception when raise_exception then if sqlerrm<>'Confirmed member required' then raise;end if;end;
 perform set_config('request.jwt.claim.sub',editor::text,true);
 perform public.live_access(s,'stop');
 if public.live_schedule(c,true)#>>'{0,attendance,0,seconds}' is distinct from '250' then raise exception 'report';end if;
 begin perform public.live_access(s,'host');raise exception 'ended';exception when raise_exception then if sqlerrm<>'Room unavailable' then raise;end if;end;
end $$;
select ok(true,'Host, learner, recurrence, time gates and overlapping attendance');
select * from finish();
rollback;
