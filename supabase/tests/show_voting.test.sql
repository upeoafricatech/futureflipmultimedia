begin;
-- Exercise the underlying domain rules in this transaction only. Finance tests cover the exposed permission boundary.
grant execute on function public.review_vote(uuid,timestamptz,boolean) to authenticated;
-- Transaction-local grant isolates the original business rules. verified_forms tests real API permissions.
grant execute on function public.cast_vote(uuid,uuid,integer,text,text) to authenticated;
create extension if not exists pgtap;
select plan(3);
insert into auth.users(id,email,email_confirmed_at,raw_user_meta_data) values ('30000000-0000-4000-8000-000000000003','vote@futureflipmultimedia.com',now(),'{"console_signup":true}'),('30000000-0000-4000-8000-000000000004','voter@example.org',now(),'{}');
update public.console_profiles set role='editor' where id='30000000-0000-4000-8000-000000000003';
select ok(not has_table_privilege('anon','public.votes','select'),'Ballots are private');
select ok(not has_table_privilege('authenticated','public.votes','insert'),'Ballots require the guarded function');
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
select set_config('request.jwt.claim.sub','30000000-0000-4000-8000-000000000004',true);
set local role authenticated;
do $$ declare r uuid:=current_setting('test.rap_rampage')::uuid; d uuid:=current_setting('test.dance_plus')::uuid; a uuid; b uuid; begin
 select id into a from public.contestants where stage_name='Vote QA 1' and show_slug='rap-rampage';
 select id into b from public.contestants where stage_name='Vote QA 1' and show_slug='dance-plus';
 begin perform public.cast_vote(r,b,1,null,null);raise exception 'invalid ballot'; exception when raise_exception then if sqlerrm<>'This contestant is unavailable.' then raise;end if;end;
 if public.cast_vote(r,a,1,null,null)<>'counted' then raise exception 'free';end if;
 begin perform public.cast_vote(r,a,1,null,null);raise exception 'duplicate'; exception when raise_exception then if sqlerrm<>'You have already voted in this round.' then raise;end if;end;
 if public.cast_vote(d,b,1,'Cash','QA759')<>'pending' then raise exception 'paid';end if;
 if exists(select from jsonb_array_elements(public.voting_board()) x where x->>'title'='Vote test' and x#>>'{choices,0,total}' is not null) then raise exception 'leak';end if;
end $$;
reset role;
select set_config('request.jwt.claim.sub','30000000-0000-4000-8000-000000000003',true);
set local role authenticated;
select public.manage_voting_round(current_setting('test.dance_plus')::uuid,1,'close');
do $$ begin
 begin perform public.manage_voting_round(current_setting('test.dance_plus')::uuid,2,'results');raise exception 'pending results';exception when raise_exception then if sqlerrm<>'Review pending payments first.' then raise;end if;end;
end $$;
select public.review_vote(id,created_at,true) from public.votes where round_id=current_setting('test.dance_plus')::uuid;
select public.manage_voting_round(current_setting('test.dance_plus')::uuid,2,'results');
reset role;
select set_config('request.jwt.claim.sub','30000000-0000-4000-8000-000000000004',true);
set local role authenticated;
do $$ begin
 begin perform public.cast_vote(current_setting('test.dance_plus')::uuid,gen_random_uuid(),3,'Cash','abc');raise exception 'late ballot'; exception when raise_exception then if sqlerrm not like 'Voting is unavailable%' then raise;end if;end;
end $$;
do $$ declare r uuid:=current_setting('test.rap_rampage')::uuid;
begin
 if jsonb_array_length(public.voting_activity())<>2 then raise exception 'Missing voter history';end if;
 begin perform public.voting_activity(r);raise exception 'Member read staff report';exception when insufficient_privilege then null;end;
 begin perform public.correct_free_vote(gen_random_uuid(),false);raise exception 'Member correction';exception when insufficient_privilege then null;end;
end $$;
reset role;
select set_config('request.jwt.claim.sub','30000000-0000-4000-8000-000000000003',true);
set local role authenticated;
do $$ declare r uuid:=current_setting('test.rap_rampage')::uuid;
begin
 if jsonb_array_length(public.voting_activity(r))<>1 then raise exception 'Missing staff record';end if;
 begin perform public.correct_free_vote(gen_random_uuid(),false);raise exception 'Editor correction';exception when insufficient_privilege then null;end;
end $$;
reset role;
update public.console_profiles set role='owner' where id='30000000-0000-4000-8000-000000000003';
set local role authenticated;
do $$ declare r uuid:=current_setting('test.rap_rampage')::uuid;
 v uuid:=(public.voting_activity(r)#>>'{0,id}')::uuid;
begin
 begin perform public.correct_free_vote(v,false);raise exception 'Open correction';exception when raise_exception then if sqlerrm not like 'Only closed%' then raise;end if;end;
 perform public.manage_voting_round(r,1,'close');
 perform public.correct_free_vote(v,false);
 if public.voting_activity(r)#>>'{0,status}' is distinct from 'rejected' then raise exception 'Correction failed';end if;
 perform public.correct_free_vote(v,true);
 perform public.manage_voting_round(r,4,'results');
 begin perform public.correct_free_vote(v,false);raise exception 'Changed published results';exception when raise_exception then if sqlerrm not like 'Only closed%' then raise;end if;end;
 if has_function_privilege('anon','public.voting_activity(uuid,integer)','execute') then raise exception 'Anonymous voting history';end if;
end $$;
set local role anon;
select is((select sum((c->>'total')::int) as verified from jsonb_array_elements(public.voting_board()) x,jsonb_array_elements(x->'choices') c where x->>'id'=current_setting('test.dance_plus')),1::bigint,'Verified payment counts once');
select * from finish();
rollback;
