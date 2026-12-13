begin;
-- Transaction-local grant isolates the original business rules. verified_forms tests real API permissions.
grant execute on function public.my_email_updates(boolean) to authenticated;
create extension if not exists pgtap;
select plan(2);
insert into auth.users(id,email,email_confirmed_at,raw_user_meta_data) values ('40000000-0000-4000-8000-000000000019','ff-opt-test@example.org',now(),'{}');
set local role service_role;
select public.submit_public_form(' FF-Opt-Test@example.org ','','','','',true);
select public.submit_public_form('ff-opt-test@example.org','Partnership','Test','Partnership request','Studio',true);
select public.submit_public_form('ff-no-updates@example.org','General','Test','Enquiry only','',false);
select public.submit_public_form('+232 79 000 000','General','Test','Phone enquiry','',false);
reset role;
do $$ declare t uuid;begin
 if exists(select from public.newsletter_subscribers where email in ('','ff-no-updates@example.org')) or (select count(*) from public.newsletter_subscribers where email='ff-opt-test@example.org' and source='footer')<>1 then raise exception 'Consent or duplicate';end if;
 if (select count(*) from public.leads where email in ('ff-opt-test@example.org','ff-no-updates@example.org') or phone='+232 79 000 000')<>3 then raise exception 'Missing lead';end if;
 select unsubscribe_token into t from public.newsletter_subscribers where email='ff-opt-test@example.org';
 if not public.leave_mailing_list(t) then raise exception 'Unsubscribe';end if;
 perform public.submit_public_form('ff-opt-test@example.org','','','','',true);
 if exists(select from public.newsletter_subscribers where email='ff-opt-test@example.org' and status='subscribed') then raise exception 'Unwanted reactivation';end if;
end $$;
select set_config('request.jwt.claim.sub','40000000-0000-4000-8000-000000000019',true);
set local role authenticated;
do $$ begin
 if public.my_email_updates() then raise exception 'Opt-out lost';end if;
 if not public.my_email_updates(true) then raise exception 'New consent';end if;
 if public.my_email_updates(false) then raise exception 'Member opt-out';end if;
end $$;
reset role;
select ok(not has_table_privilege('anon','public.newsletter_subscribers','select'),'Subscriber addresses are private');
select ok(not has_function_privilege('anon','public.my_email_updates(boolean)','execute'),'Member preferences require authentication');
select * from finish();
rollback;
