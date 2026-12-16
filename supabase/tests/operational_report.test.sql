begin;
create extension if not exists pgtap;
select plan(1);
insert into auth.users(id,email,email_confirmed_at,raw_user_meta_data) values
 ('70000000-0000-4000-8000-000000000033','reports@futureflipmultimedia.com',now(),'{"console_signup":true}'),
 ('70000000-0000-4000-8000-000000000034','reports-member@example.org',now(),'{}');
update public.console_profiles set role='sales' where id='70000000-0000-4000-8000-000000000033';
do $$ declare report jsonb;
begin
 if has_function_privilege('anon','public.operational_report()','execute') then raise exception 'anonymous';end if;
 perform set_config('request.jwt.claim.sub','70000000-0000-4000-8000-000000000034',true);
 begin perform public.operational_report(); raise exception 'member';exception when insufficient_privilege then null;end;
 perform set_config('request.jwt.claim.sub','70000000-0000-4000-8000-000000000033',true);
 report:=public.operational_report();
 if jsonb_array_length(report->'series')<>60 or report->'queues'<>'null'::jsonb or exists(select from jsonb_array_elements(report->'series') d where d ?| array['votes','enrolments','completions','applications']) then raise exception 'sales';end if;
 update public.console_profiles set role='editor' where id=auth.uid();
 report:=public.operational_report();
 if report#>>'{queues,certificates}' is null or (report#>>'{series,59,signups}')::int is null then raise exception 'editor';end if;
 if (select coalesce(sum((d->>'tickets')::int),0) from jsonb_array_elements(report->'series') d)<>(select count(*) from public.event_passes where state in ('issued','used') and not demo and voided_at is null and issued_at between date_trunc('day',now(),'Africa/Freetown')-interval '59 days' and now()) then raise exception 'ticket count';end if;
end $$;
select pass('Only staff see daily counts and sales cannot see editorial queues');
select * from finish();
rollback;