-- The app streams downloads after an authenticated lookup. Browser sessions
-- cannot list, read or write objects in this bucket, even with a known key.
insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types)
values('class-materials','class-materials',false,4194304,array['application/pdf','image/jpeg','image/png','text/plain']);
create policy class_materials_private on storage.objects as restrictive for all to anon,authenticated
 using(bucket_id <> 'class-materials') with check(bucket_id <> 'class-materials');

create table private.class_materials (
 id uuid primary key,
 class_id uuid not null references public.masterclasses(id) on delete cascade,
 lesson_version uuid,
 object_key text not null unique,
 label text not null check(length(trim(label)) between 1 and 120),
 extension text not null check(extension in ('pdf','png','jpg','txt')),
 bytes integer not null check(bytes between 1 and 4194304),
 created_by uuid references auth.users(id) on delete set null,
 created_at timestamptz not null default now(),
 retired_at timestamptz,
 retired_by uuid references auth.users(id) on delete set null,
 replaces uuid references private.class_materials(id) on delete set null
);
create index current_materials on private.class_materials(class_id,lesson_version) where retired_at is null;
alter table private.class_materials enable row level security;
create policy private_materials on private.class_materials for all using(false) with check(false);
revoke all on private.class_materials from public,anon,authenticated;

create function public.class_materials(p_class uuid,p_editor boolean default false)
returns jsonb language plpgsql stable security definer set search_path='' as $$
declare result jsonb;
begin
 if p_editor is true then
  if not public.can_edit() then return null;end if;
 elsif not exists(select from public.enrollments e join public.masterclasses c on c.id=e.class_id
  where e.class_id=p_class and e.member_id=auth.uid() and e.status='confirmed'
  and c.status in ('open','closed') and private.is_active_member(auth.uid())) then return null;
 end if;
 select jsonb_build_object('title',c.title,
  'lessons',coalesce((select jsonb_agg(jsonb_build_object('version',l.version_id,'title',l.title) order by l.position)
    from private.course_lessons l where l.class_id=c.id),'[]'),
  'files',coalesce((select jsonb_agg(jsonb_build_object('id',m.id,'version',m.lesson_version,'label',m.label,
     'extension',m.extension,'bytes',m.bytes,'uploaded',m.created_at,'key',m.object_key) order by m.created_at desc)
   from private.class_materials m where m.class_id=c.id and m.retired_at is null
   and (m.lesson_version is null or exists(select from private.course_lessons l where l.class_id=c.id and l.version_id=m.lesson_version))),'[]'))
 into result from public.masterclasses c where c.id=p_class;
 return result;
end $$;

-- A replacement and its withdrawal commit together. Keep old versions private.
create function public.change_class_material(p_class uuid,p_version uuid,p_remove uuid,p_file uuid,p_label text,p_extension text,p_bytes integer)
returns void language plpgsql security definer set search_path='' as $$
begin
 if not public.can_edit() or auth.uid() is null then raise exception 'Editor required';end if;
 perform from public.masterclasses where id=p_class for update;
 if not found then raise exception 'Class unavailable';end if;
 if p_version is not null and not exists(select from private.course_lessons where class_id=p_class and version_id=p_version)
 then raise exception 'Lesson changed';end if;
 if p_remove is not null then
  update private.class_materials set retired_at=now(),retired_by=auth.uid()
   where id=p_remove and class_id=p_class and lesson_version is not distinct from p_version and retired_at is null;
  if not found then raise exception 'File changed';end if;
 end if;
 if p_file is not null then
  if not exists(select from storage.objects where bucket_id='class-materials'
    and name=p_class::text||'/'||auth.uid()::text||'/'||p_file::text||'.'||p_extension)
   then raise exception 'Upload missing';end if;
  insert into private.class_materials(id,class_id,lesson_version,label,extension,bytes,created_by,replaces,object_key)
   values(p_file,p_class,p_version,trim(p_label),p_extension,p_bytes,auth.uid(),p_remove,p_class::text||'/'||auth.uid()::text||'/'||p_file::text||'.'||p_extension);
 elsif p_remove is null then raise exception 'Select a material';end if;
end $$;
revoke all on function public.class_materials(uuid,boolean),public.change_class_material(uuid,uuid,uuid,uuid,text,text,integer) from public,anon,authenticated;
grant execute on function public.class_materials(uuid,boolean),public.change_class_material(uuid,uuid,uuid,uuid,text,text,integer) to authenticated;
