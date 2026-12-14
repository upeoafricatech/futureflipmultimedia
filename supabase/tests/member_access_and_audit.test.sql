begin;
create extension if not exists pgtap;
select plan(23);

insert into auth.users (id, email, email_confirmed_at, raw_user_meta_data) values
  ('bf140000-0000-4000-8000-000000000001', 'member-owner@futureflipmultimedia.com', now(), '{"console_signup":true}'),
  ('bf140000-0000-4000-8000-000000000002', 'member-editor@futureflipmultimedia.com', now(), '{"console_signup":true}'),
  ('bf140000-0000-4000-8000-000000000003', 'member-pending@futureflipmultimedia.com', now(), '{"console_signup":true}'),
  ('bf140000-0000-4000-8000-000000000004', 'audited-member@example.org', now(), '{"full_name":"Directory Test"}'),
  ('bf140000-0000-4000-8000-000000000005', 'legacy-staff@example.org', now(), '{}');
update public.console_profiles set role = 'owner' where id = 'bf140000-0000-4000-8000-000000000001';
update public.console_profiles set role = 'editor' where id = 'bf140000-0000-4000-8000-000000000002';
insert into public.user_roles (user_id, role) values ('bf140000-0000-4000-8000-000000000005', 'admin');

select ok(not has_function_privilege('anon', 'public.console_members(text, integer)', 'execute'), 'Anonymous directory access denied');
select ok(not has_table_privilege('authenticated', 'public.account_audit', 'INSERT,UPDATE,DELETE'), 'Audit history cannot be edited by authenticated users');
set local role authenticated;
set local request.jwt.claim.sub = 'bf140000-0000-4000-8000-000000000004';
select ok(public.is_active_member(), 'A verified member can enter the member area');
select throws_ok($$select public.console_members()$$, '42501', 'Owner access required', 'Members cannot read the directory');

set local request.jwt.claim.sub = 'bf140000-0000-4000-8000-000000000002';
select ok(not public.is_active_member(), 'An editor cannot use the member area despite the legacy member role');
select throws_ok($$select public.manage_member_access('bf140000-0000-4000-8000-000000000004', 'member_suspension', true)$$,
  '42501', 'Owner access required', 'An editor cannot suspend a member');

set local request.jwt.claim.sub = 'bf140000-0000-4000-8000-000000000003';
select ok(not public.is_active_member(), 'Pending and revoked staff cannot use the member area');
set local request.jwt.claim.sub = 'bf140000-0000-4000-8000-000000000005';
select ok(not public.is_active_member(), 'Legacy staff roles cannot authorize member access');

set local request.jwt.claim.sub = 'bf140000-0000-4000-8000-000000000001';
select ok(not public.is_active_member() and public.is_owner(), 'An owner can use the console only');
select results_eq($$select email from public.console_members('directory test')$$,
  $$values ('audited-member@example.org'::text)$$, 'Owner can search names without case sensitivity');
select is((select count(*) from public.console_members('futureflipmultimedia.com')), 0::bigint, 'Console accounts excluded from the member directory');
select throws_ok($$select public.manage_member_access('bf140000-0000-4000-8000-000000000002', 'member_role', false)$$,
  '22023', 'Member account not found', 'Member controls cannot modify staff');

select public.manage_member_access('bf140000-0000-4000-8000-000000000004', 'member_suspension', true);
select public.manage_member_access('bf140000-0000-4000-8000-000000000004', 'member_suspension', true);
select results_eq($$select actor_email, subject_email, previous_value, new_value, created_at is not null
  from public.account_audit where change_type = 'member_suspension'$$,
  $$values ('member-owner@futureflipmultimedia.com'::text, 'audited-member@example.org'::text, 'false'::text, 'true'::text, true)$$,
  'The audit row records actor, subject, timestamp and values, once per actual change');

set local request.jwt.claim.sub = 'bf140000-0000-4000-8000-000000000004';
select ok(not public.is_active_member(), 'Suspension takes effect with the existing session');
select is((select count(*) from public.account_audit), 0::bigint, 'Members cannot read audit history');
select throws_ok($$select public.current_email_updates()$$, 'P0001', 'Verified email required', 'Suspended accounts cannot use member preferences directly');

set local request.jwt.claim.sub = 'bf140000-0000-4000-8000-000000000001';
select public.manage_member_access('bf140000-0000-4000-8000-000000000004', 'member_suspension', false);
select public.manage_member_access('bf140000-0000-4000-8000-000000000004', 'member_role', false);
select is((select has_member_role from public.console_members('audited-member@example.org')), false, 'Revoked members remain searchable for reinstatement');
set local request.jwt.claim.sub = 'bf140000-0000-4000-8000-000000000004';
select ok(not public.is_active_member(), 'Removing the member role denies access without suspension');

set local role service_role;
select throws_ok($$select public.verified_member_form('bf140000-0000-4000-8000-000000000004', 'my_email_updates', '{}')$$,
  '42501', 'Active member required', 'Server-verified forms still enforce the member role');
set local role authenticated;
set local request.jwt.claim.sub = 'bf140000-0000-4000-8000-000000000001';
select public.manage_member_access('bf140000-0000-4000-8000-000000000004', 'member_role', true);
update public.console_profiles set role = 'sales' where id = 'bf140000-0000-4000-8000-000000000002';
select results_eq($$select actor_email, previous_value, new_value from public.account_audit where change_type = 'staff_role'$$,
  $$values ('member-owner@futureflipmultimedia.com'::text, 'editor'::text, 'sales'::text)$$,
  'The existing Team role control records its changes too');
select is((select count(*) from public.account_audit), 5::bigint, 'Each real change produces one audit row');

set local request.jwt.claim.sub = 'bf140000-0000-4000-8000-000000000002';
select is((select count(*) from public.account_audit), 0::bigint, 'Staff without owner access cannot read the log');
set local request.jwt.claim.sub = 'bf140000-0000-4000-8000-000000000004';
select ok(public.is_active_member(), 'Granting the member role restores an unsuspended account');

select * from finish();
rollback;
