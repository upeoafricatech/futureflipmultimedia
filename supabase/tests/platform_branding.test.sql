begin;
create extension if not exists pgtap;
select plan(3);
select ok(not has_column_privilege('anon','public.console_settings','icon_path','select'), 'Anonymous clients cannot query console settings');
select ok(exists (select from pg_policies where schemaname='public' and tablename='console_settings' and cmd='UPDATE' and qual like '%is_owner%'), 'Only the owner may change branding');
update public.console_settings set icon_path='brand/icons/99999999-0000-4000-8000-000000000001' where id=1;
select ok(exists(select from public.console_settings where id=1 and icon_path='brand/icons/99999999-0000-4000-8000-000000000001'), 'Branding keeps the saved icon version');
do $$ begin
  begin
    update public.console_settings set icon_path='https://example.org/icon.png' where id=1;
    raise exception 'Expected untrusted icon path to be rejected';
  exception when check_violation then null; end;
end $$;
select * from finish();
rollback;
