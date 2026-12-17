begin;
set local futureflip.isolated_sandbox='on';
update public.billing_methods set enabled=true where id='monime_sandbox';
-- Transaction-local grant isolates the original business rules. verified_forms tests real API permissions.
grant execute on function public.book_event_pass(uuid,uuid,numeric,text,text) to authenticated;
create extension if not exists pgtap;
select plan(1);
insert into auth.users(id,email,email_confirmed_at,raw_user_meta_data) values
 ('40000000-0000-4000-8000-000000001800','checkout-qa@example.org',now(),'{}');
insert into public.events(id,title,slug,starts_at,published_at,ticket_methods,ticket_tiers)
values('40000000-0000-4000-8000-000000001801','Checkout QA','checkout-qa',now()+interval '1 day',now(),array['Monime'],
'[{"id":"40000000-0000-4000-8000-000000001802","name":"VIP","limit":1,"price":12.25}]');
set local role authenticated;
set local request.jwt.claim.sub='40000000-0000-4000-8000-000000001800';
do $$ begin
 if has_function_privilege('authenticated','public.settle_checkout(uuid,text,text,bigint,text,text)','execute')
 or has_function_privilege('anon','public.reserve_checkout(uuid,uuid,uuid,numeric,text)','execute') then raise exception 'Bad grants';end if;
 begin perform public.book_event_pass('40000000-0000-4000-8000-000000001801','40000000-0000-4000-8000-000000001802',12.25,'fake','Monime');
 raise exception 'Bypass';exception when others then if sqlerrm<>'method' then raise;end if;end;
end $$;
reset role;
set local role service_role;
do $$ declare
 m uuid:='40000000-0000-4000-8000-000000001800';e uuid:='40000000-0000-4000-8000-000000001801';
 t uuid:='40000000-0000-4000-8000-000000001802';a uuid;b uuid;
begin
 a:=public.reserve_checkout(m,e,t,12.25,'sandbox');
 if a<>public.reserve_checkout(m,e,t,12.25,'sandbox') then raise exception 'Duplicate';end if;
 perform public.settle_checkout(a,'sandbox','sps-qa1',1225,'pending');
 begin perform public.settle_checkout(a,'sandbox','sps-qa1',1,'completed');raise exception 'Amount';exception when others then if sqlerrm<>'mismatch' then raise;end if;end;
 begin perform public.settle_checkout(a,'live','sps-qa1',1225,'completed');raise exception 'Mode';exception when others then if sqlerrm<>'mismatch' then raise;end if;end;
 begin perform public.settle_checkout(a,'sandbox','sps-qa2',1225,'completed');raise exception 'Session';exception when others then if sqlerrm<>'mismatch' then raise;end if;end;
 perform public.settle_checkout(a,'sandbox','sps-qa1',1225,'expired');
 b:=public.reserve_checkout(m,e,t,12.25,'sandbox');
 if a=b then raise exception 'Stock';end if;
 perform public.settle_checkout(b,'sandbox','sps-qa2',1225,'completed','wke-qa');
 perform public.settle_checkout(b,'sandbox','sps-qa2',1225,'completed','wke-qa');
 if (select count(*) from public.event_passes where member_id=m and demo and state='issued' and issued_at is not null)<>1 then raise exception 'Issue';end if;
end $$;
reset role;
select pass('Checkout access, amount, mode, expiry, retries and issuance');
select * from finish();
rollback;
