begin;
create extension if not exists pgtap;
select plan(1);
insert into public.articles (slug,title,body,excerpt,published_at,deleted_at) values
 ('ff-test-news-draft','Test','Body','Summary',null,null),
 ('ff-test-news-scheduled','Test','Body','Summary',now()+interval '1 day',null),
 ('ff-test-news-trash','Test','Body','Summary',now(),now()),
 ('ff-test-news-live','Test','Body','Summary',now(),null);
set local role anon;
do $$
begin
 if (select array_agg(slug) from public.articles where slug like 'ff-test-news-%') is distinct from array['ff-test-news-live'] then
   raise exception 'Public article visibility failed';
 end if;
 if has_column_privilege('anon','public.articles','created_by','select')
    or has_table_privilege('anon','public.articles','update') then
   raise exception 'Unexpected anonymous editorial access';
 end if;
end $$;
reset role;
select pass('Only published news is visible to anonymous readers');
select * from finish();
rollback;
