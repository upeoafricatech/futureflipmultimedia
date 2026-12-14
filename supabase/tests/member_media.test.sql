begin;
create extension if not exists pgtap;
select plan(10);
insert into auth.users(id,email,email_confirmed_at,raw_user_meta_data) values
 ('bf140000-0000-4000-8000-000000000011','music1@example.org',now(),'{}'),
 ('bf140000-0000-4000-8000-000000000012','music2@example.org',now(),'{}');
insert into public.music_releases(title,artist,url,published_at,deleted_at) values
 ('Visible','Test','https://audiomack.com/ff-test/song/show',now(),null),
 ('Draft','Test','https://audiomack.com/ff-test/song/draft',null,null),
 ('Scheduled','Test','https://audiomack.com/ff-test/song/later',now()+interval '1 day',null),
 ('Trash','Test','https://audiomack.com/ff-test/song/trash',now(),now());
select ok(not has_table_privilege('anon','public.music_releases','select'),'no anonymous releases');
select ok(not has_table_privilege('anon','public.member_media','select'),'no anonymous history');
set local role authenticated;
set local request.jwt.claims = '{"sub":"bf140000-0000-4000-8000-000000000011"}';
select is((select count(*) from public.music_releases where artist='Test'),1::bigint,'only published releases');
update public.music_releases set title='Changed' where artist='Test';
select is((select count(*) from public.music_releases where title='Visible' and artist='Test'),1::bigint,'member cannot edit catalogue');
insert into public.member_media(member_id,media_key,saved) values(auth.uid(),'youtube:JliTptW6Sl0',true);
insert into public.member_media(member_id,media_key,opened_at) values(auth.uid(),'youtube:JliTptW6Sl0',now())
  on conflict(member_id,media_key) do update set opened_at=excluded.opened_at;
select ok((select saved and opened_at is not null from public.member_media),'open preserves save');
set local request.jwt.claims = '{"sub":"bf140000-0000-4000-8000-000000000012"}';
select is((select count(*) from public.member_media),0::bigint,'no cross-member reads');
update public.member_media set saved=false;
delete from public.member_media;
do $$begin
  insert into public.member_media(member_id,media_key) values('bf140000-0000-4000-8000-000000000011','vimeo:123');
  raise exception 'cross-member insert succeeded';
exception when insufficient_privilege then null;
end$$;
set local request.jwt.claims = '{"sub":"bf140000-0000-4000-8000-000000000011"}';
select is((select count(*) from public.member_media),1::bigint,'cross-member insert and delete blocked');
select ok((select saved from public.member_media),'cross-member edit blocked');
set local request.jwt.claims = '{"sub":"bf140000-0000-4000-8000-000000000011","session_id":"bf140000-0000-4000-8000-000000000021"}';
select is((select count(*) from public.member_media),0::bigint,'revoked session cannot read history');
select is((select count(*) from public.music_releases),0::bigint,'revoked session cannot read releases');
select * from finish();
rollback;
