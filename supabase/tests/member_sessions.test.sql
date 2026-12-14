begin;
create extension if not exists pgtap;
select plan(8);
insert into auth.users(id,email,email_confirmed_at,raw_user_meta_data) values
 ('bf140000-0000-4000-8000-000000000011','sessions1@example.org',now(),'{}'),
 ('bf140000-0000-4000-8000-000000000012','sessions2@example.org',now(),'{}');
insert into auth.sessions(id,user_id,created_at) values
 ('bf140000-0000-4000-8000-000000000021','bf140000-0000-4000-8000-000000000011',now()),
 ('bf140000-0000-4000-8000-000000000022','bf140000-0000-4000-8000-000000000011',now()),
 ('bf140000-0000-4000-8000-000000000023','bf140000-0000-4000-8000-000000000012',now());
select ok(not has_function_privilege('anon','public.member_sessions()','execute'),'private list');
set local role authenticated;
set local request.jwt.claims = '{"sub":"bf140000-0000-4000-8000-000000000011","session_id":"bf140000-0000-4000-8000-000000000021"}';
select is((select count(*) from public.member_sessions()),2::bigint,'own sessions only');
select is((select count(*) from public.member_sessions() where current_device),1::bigint,'current device');
select ok(not public.revoke_member_session('bf140000-0000-4000-8000-000000000023'),'other member protected');
select ok(not public.revoke_member_session('bf140000-0000-4000-8000-000000000021'),'current session protected');
select ok(public.revoke_member_session('bf140000-0000-4000-8000-000000000022'),'own remote session revoked');
select is((select count(*) from public.member_sessions()),1::bigint,'updated list');
set local request.jwt.claims = '{"sub":"bf140000-0000-4000-8000-000000000011","session_id":"bf140000-0000-4000-8000-000000000022"}';
select ok(not public.is_active_member(),'revoked session denied');
select * from finish();
rollback;
