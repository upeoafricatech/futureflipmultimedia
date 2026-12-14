begin;
create extension if not exists pgtap;
select plan(2);
insert into public.events(id, title, slug, published_at)
values ('03000000-0000-4000-b000-000000000080', 'Announcement', 'test-undated-announcement', now());
set local role anon;
select ok(exists (
  select 1 from public.events where slug='test-undated-announcement'
  and starts_at is null and venue is null and ticket_tiers='[]'::jsonb
), 'Announcements are visible without a date, venue or ticket offers');
reset role;
do $$
declare eid uuid := '03000000-0000-4000-b000-000000000080';
begin
  begin
    update public.events set registration_closes_at=now() where id=eid;
    raise exception 'Registration opened without a date';
  exception when check_violation then null; end;
  begin
    update public.events set ticket_tiers='[{"name":"General"}]' where id=eid;
    raise exception 'Tickets opened without a date';
  exception when check_violation then null; end;
  begin
    insert into public.ticket_types(event_id,name) values(eid,'General');
    raise exception 'Legacy tickets opened without a date';
  exception when raise_exception then
    if sqlerrm <> 'Set an event date before adding tickets' then raise; end if;
  end;
  update public.events set starts_at=now()+interval '1 day' where id=eid;
  insert into public.ticket_types(event_id,name) values(eid,'General');
  begin
    update public.events set starts_at=null where id=eid;
    raise exception 'Ticketed date was removed';
  exception when raise_exception then
    if sqlerrm <> 'Events with tickets require a confirmed date' then raise; end if;
  end;
end $$;
select ok(exists (select 1 from public.events where slug='test-undated-announcement'
  and starts_at is not null), 'Date is editable until tickets are attached');
select * from finish();
rollback;
