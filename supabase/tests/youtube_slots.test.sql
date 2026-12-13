begin;
create extension if not exists pgtap;
select plan(2);
insert into public.videos (title,provider,url,published_at,deleted_at)
values ('QA playback public','youtube','https://youtu.be/JliTptW6Sl0',now(),null),
 ('QA playback draft','youtube','https://youtu.be/JliTptW6Sl0',null,null),
 ('QA playback deleted','youtube','https://youtu.be/JliTptW6Sl0',now(),now()),
 ('QA playback external','vimeo',null,now(),null);
set local role anon;
select is((select string_agg(title,',') from public.videos where title like 'QA playback %'),'QA playback public','Only published YouTube links are available to visitors');
reset role;
insert into public.youtube_slots(slot,video_id,title,ends_at) values
 ('live','JliTptW6Sl0','Expired',now()-interval '1 hour'),
 ('featured','p2S98wf2ZYE','Featured',null);
set local role anon;
do $$ begin
 if (select count(*) from public.youtube_slots) <> 1 or not exists(select from public.youtube_slots where slot='featured') then raise exception 'visibility';end if;
 if has_table_privilege('anon','public.youtube_slots','insert') then raise exception 'write';end if;
end $$;
set local role authenticated;
do $$ begin
 delete from public.youtube_slots;
 if found then raise exception 'non-editor deletion'; end if;
end $$;
reset role;
select is((select count(*) from public.youtube_slots),2::bigint,'Only editors can change the YouTube lineup');
select * from finish();
rollback;
