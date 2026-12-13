begin;
create extension if not exists pgtap;
select plan(7);
insert into auth.users(id,email,email_confirmed_at,raw_user_meta_data) values
('10000000-0000-4000-8000-000000000021','shows@futureflipmultimedia.com',now(),'{"console_signup":true}'),
('10000000-0000-4000-8000-000000000022','viewer@example.org',now(),'{}');
update public.console_profiles set role='editor' where id='10000000-0000-4000-8000-000000000021';
set local role authenticated;
set local request.jwt.claim.sub='10000000-0000-4000-8000-000000000022';
select is((select count(*)::int from public.show_pages),0,'Members cannot read drafts');
select is_empty($q$update public.show_pages set draft=null returning slug$q$,'Members cannot update');
set local request.jwt.claim.sub='10000000-0000-4000-8000-000000000021';
select is((select count(*)::int from public.show_pages),2,'Editor sees both shows');
update public.show_pages set draft='{"test":true}',updated_by=auth.uid() where slug='dance-plus';
select ok((select draft ? 'test' from public.show_pages where slug='dance-plus'),'Editor saves draft');
select throws_ok($q$update public.show_pages set published=jsonb_set(published,'{schedule,seasons,0,contestants}','[{"published":true,"consent":false}]'), updated_by=auth.uid() where slug='dance-plus'$q$,'23514',null,'Uncleared profile rejected');
set local role anon;
select ok(not has_table_privilege('anon','public.show_pages','select'),'Anonymous cannot see draft table');
select is(public.published_show('dance-plus')#>>'{hero,title}','Dance Plus','Draft does not change public version');
select * from finish();
rollback;
