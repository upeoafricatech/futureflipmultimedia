begin;
create extension if not exists pgtap;
select plan(5);
select ok(not has_function_privilege('anon','public.save_offline_options(jsonb)','execute'),'Anonymous writes denied');
select throws_ok($$select public.save_offline_options('{}'::jsonb)$$,'42501',null,'Owner required');
insert into auth.users(id,email,email_confirmed_at,raw_user_meta_data)
values ('30000000-0000-4000-8000-000000000075','billing-test@futureflipmultimedia.com',now(),'{"console_signup":true}');
update public.console_profiles set role='owner' where id='30000000-0000-4000-8000-000000000075';
select set_config('request.jwt.claim.sub','30000000-0000-4000-8000-000000000075',true);
select throws_ok($$select public.save_offline_options('{}'::jsonb)$$,'22023',null,'Missing instructions rejected');
select public.save_offline_options('{"Orange Money":{"enabled":true,"instructions":"USSD"},"Afrimoney":{"enabled":false,"instructions":"Private draft"},"Cash":{"enabled":false,"instructions":""}}');
select is(public.offline_options(),'{"Orange Money":"USSD"}'::jsonb,'Show enabled methods only');
select public.save_offline_options('{"Orange Money":{"enabled":false,"instructions":"USSD"},"Afrimoney":{"enabled":false,"instructions":""},"Cash":{"enabled":false,"instructions":""}}');
select is(public.offline_options(),'{}'::jsonb,'Disable all offline methods');
select * from finish();
rollback;
