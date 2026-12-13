-- Each Supabase project uses its own storage host. The editor also validates
-- the exact configured project origin before saving a contestant.
alter table public.contestants drop constraint contestants_photo_src_check,
 add constraint contestants_photo_src_check check (
  photo_src like '/images/%'
  or photo_src ~ '^https://[a-z0-9]{20}[.]supabase[.]co/storage/v1/object/public/public-media/[^?#]+$'
 );
