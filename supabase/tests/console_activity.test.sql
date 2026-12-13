begin;
create extension if not exists pgtap;
select plan(5);
select ok(not has_function_privilege('anon','public.console_activity()','execute'),'Anonymous access denied');
insert into auth.users(id,email,email_confirmed_at,raw_user_meta_data) values
('10000000-0000-4000-8000-000000000019','stats@futureflipmultimedia.com',now(),'{"console_signup":true}'),
('10000000-0000-4000-8000-000000000020','fan@example.org',now(),'{}');
update public.console_profiles set role='editor' where id='10000000-0000-4000-8000-000000000019';
set local role authenticated;
set local request.jwt.claim.sub='10000000-0000-4000-8000-000000000020';
select throws_ok('select public.console_activity()','42501','Staff access required','Members cannot read analytics');
set local request.jwt.claim.sub='10000000-0000-4000-8000-000000000019';
select is(jsonb_array_length(public.console_activity()->'series'),30,'Thirty days including today');
select is((public.console_activity()->>'active')::int,1,'Staff excluded from member count');
select is((public.console_activity()->'series'->-1->>'signups')::int,1,'Only member verification counted');
select * from finish();
rollback;
