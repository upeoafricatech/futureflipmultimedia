begin;
create extension if not exists pgtap;
select plan(19);
select ok(not public.staff_domain('staff@altruistechluminary.org'),'Reject the former domain');
select ok(public.staff_domain('staff@ALTRUISTECHLUMINARYCENTER.ORG'),'Accept exact new domain');
select ok(not public.staff_domain('staff@sub.altruistechluminarycenter.org'),'Reject new domain subdomains');
select ok(not public.staff_domain('staff@altruistechluminarycenter.org.example.com'),'Reject new domain suffixes');
insert into auth.users(id,email,email_confirmed_at,raw_user_meta_data)
values ('10000000-0000-4000-8000-000000000001','staff@FutureFlipMultimedia.com',now(),'{"console_signup":true,"role":"owner"}'),
('10000000-0000-4000-8000-000000000002','staff@averissystems.com',null,'{"console_signup":true}'),
('10000000-0000-4000-8000-000000000003','staff@upeoafricatechnologies.co.ke',now(),'{"console_signup":true}'),
('10000000-0000-4000-8000-000000000004','member@gmail.com',now(),'{"role":"owner"}');
select is((select count(*)::int from public.console_profiles where id::text like '10000000-%'),2,'Only confirmed staff provisioned');
select ok(not public.staff_domain('x@futureflipmultimedia.com.example.org'),'No suffixes');
select ok(not public.staff_domain('x@sub.averissystems.com'),'No subdomains');
select throws_ok($q$insert into auth.users(id,email,raw_user_meta_data) values(gen_random_uuid(),'x@gmail.com','{"console_signup":true}')$q$,'P0001','Staff domain required','Reject console signup outside approved domains');
update auth.users set email_confirmed_at=now() where id='10000000-0000-4000-8000-000000000002';
select is((select count(*)::int from public.console_profiles where id::text like '10000000-%'),3,'Confirmation queues staff approval');
set local role authenticated;
set local request.jwt.claim.sub='10000000-0000-4000-8000-000000000004';
select ok(not public.is_staff(),'Member denied');
select is((select count(*)::int from public.console_settings),0,'Private settings hidden');
select is((select count(*)::int from public.console_profiles),0,'Team hidden');
set local request.jwt.claim.sub='10000000-0000-4000-8000-000000000001';
select ok(not public.is_staff(),'Pending users have no console access');
select is((select count(*)::int from public.console_settings),0,'Pending users cannot read private settings');
reset role;
update public.console_profiles set role='editor' where id=auth.uid();
set local role authenticated;
select is(public.staff_role(),'editor','Metadata cannot grant owner');
select is((select count(*)::int from public.console_settings),1,'Staff settings visible');
select throws_ok($q$update public.console_profiles set role='owner' where id=auth.uid()$q$,'42501',null,'Cannot self-promote');
reset role;
update public.profiles set suspended_at=now() where id=auth.uid();
select ok(not public.is_staff(),'Suspension enforced');
update public.profiles set suspended_at=null where id=auth.uid();
update auth.users set email='member2@gmail.com' where id=auth.uid();
select ok(not public.is_staff(),'Changed email loses access');
select * from finish();
rollback;
