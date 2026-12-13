begin;
create extension if not exists pgtap;
select plan(1);
insert into auth.users(id,email,email_confirmed_at,raw_user_meta_data) values
('10000000-0000-4000-8000-000000001355','ff-events-1355@example.org',now(),'{}'),
('10000000-0000-4000-8000-000000001356','ff-events-1356@example.org',now(),'{}');
insert into public.events(slug,title,starts_at,mode,published_at,deleted_at) values
('test-1355-draft','Draft',now(),'online',null,null),
('test-1355-public','Public',now(),'online',now(),null),
('test-1355-future','Future',now(),'online',now()+interval '1 day',null),
('test-1355-trash','Trash',now(),'online',now(),now());
set local role anon;
do $$ begin
if (select array_agg(slug) from public.events where slug like 'test-1355-%') is distinct from array['test-1355-public'] then raise exception 'Visibility';end if;
if has_table_privilege('anon','public.event_reads','select') then raise exception 'Private receipts';end if;
end $$;
reset role;
do $$ begin perform set_config('test.event_id',id::text,true),set_config('test.rev',updated_at::text,true) from public.events where slug='test-1355-public';end $$;
set local role authenticated;
set local request.jwt.claim.sub='10000000-0000-4000-8000-000000001355';
insert into public.event_reads(event_id,version) select current_setting('test.event_id')::uuid,current_setting('test.rev')::timestamptz;
do $$ begin
if (select count(*) from public.event_reads)<>1 then raise exception 'Missing receipt';end if;
end $$;
set local request.jwt.claim.sub='10000000-0000-4000-8000-000000001356';
do $$ begin
if exists(select from public.event_reads) then raise exception 'Other member visible';end if;
begin
insert into public.event_reads(member_id,event_id,version) select '10000000-0000-4000-8000-000000001355',current_setting('test.event_id')::uuid,current_setting('test.rev')::timestamptz;
raise exception 'Wrong member allowed';
exception when insufficient_privilege then null; end;
end $$;
reset role;
select pass('Public event visibility and private member receipts');
select * from finish();
rollback;
