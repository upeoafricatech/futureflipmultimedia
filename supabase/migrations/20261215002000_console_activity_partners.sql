-- Keep public partner identities and staff-maintained data in one place.
insert into public.partners(name,slug,url,logo_path,sort_order)
select s.* from (values
 ('Slik TV','slik-tv','https://sliktv.com/','/icons/brands/partners/slik-tv-logo.png',10),
 ('Epic Radio 99.3 FM','epic-radio-99-3-fm','https://myepiconline.com/','/icons/brands/partners/epic-radio.png',20),
 ('Orange Money','orange-money','https://www.orange.sl/','/icons/brands/orange-money.svg',30)
) s(name,slug,url,logo_path,sort_order)
where not exists(select 1 from public.partners p where lower(trim(p.name))=lower(s.name)
 or lower(rtrim(p.url,'/'))=lower(rtrim(s.url,'/')) or p.logo_path=s.logo_path)
on conflict(slug) do nothing;

create table private.console_activity (
 id uuid primary key default gen_random_uuid(),
 created_at timestamptz not null default clock_timestamp(),
 actor_id uuid not null,
 actor_email text not null,
 area text not null,
 subject_id text not null,
 subject text not null,
 action text not null,
 fields text[] not null,
 previous_value text,
 new_value text
);
alter table private.console_activity enable row level security;
create policy internal_only on private.console_activity for all using(false) with check(false);
revoke all on private.console_activity from public,anon,authenticated,service_role;
create index console_activity_recent on private.console_activity(created_at desc,id desc);

-- Capture only authenticated staff actions. Never store row snapshots, payment
-- references, file contents, messages or credentials in the audit trail.
create function private.record_console_activity() returns trigger
language plpgsql security definer set search_path='' as $$
declare
 actor uuid:=auth.uid();
 before_row jsonb;
 after_row jsonb;
 item jsonb;
 changes text[];
 verb text;
 label text;
 identity_key text;
 field text;
begin
 if actor is null or not public.is_staff() then return null; end if;
 before_row:=case when tg_op='INSERT' then '{}'::jsonb else to_jsonb(old)-'updated_at' end;
 after_row:=case when tg_op='DELETE' then '{}'::jsonb else to_jsonb(new)-'updated_at' end;
 item:=case when tg_op='DELETE' then before_row else after_row end;
 identity_key:=coalesce(item->>'id',item->>'slug',item->>'slot',item->>'key',item->>'method',item->>'lesson_id');
 if identity_key is null then return null; end if;
 changes:=array(select k from jsonb_object_keys(before_row||after_row) k
    where before_row->k is distinct from after_row->k order by k);
 if cardinality(changes)=0 then return null; end if;
 verb:=case when tg_op='INSERT' then 'Created' when tg_op='DELETE' then 'Deleted'
   when before_row->>'deleted_at' is null and after_row->>'deleted_at' is not null then 'Trashed'
   when before_row->>'deleted_at' is not null and after_row->>'deleted_at' is null then 'Restored'
   else 'Updated' end;
 label:=case when tg_table_name in ('clients','partners','experts','products') then item->>'name'
   when tg_table_name in ('articles','events','videos','masterclasses','voting_rounds','music_releases','live_classes','case_studies','course_lessons') then item->>'title'
   when tg_table_name='contestants' then item->>'stage_name'
   when tg_table_name='event_passes' then item->>'event_title' end;
 field:=case when 'status'=any(changes) then 'status' when 'state'=any(changes) then 'state'
   when 'published_at'=any(changes) then 'published_at'
   when 'name'=any(changes) and tg_table_name in ('clients','partners','experts','products') then 'name'
   when 'title'=any(changes) and label is not null then 'title' end;
 insert into private.console_activity(actor_id,actor_email,area,subject_id,subject,action,fields,previous_value,new_value)
 select actor,c.email,tg_table_name,identity_key,coalesce(nullif(label,''),identity_key),verb,
   case when verb='Updated' then changes else '{}'::text[] end,before_row->>field,after_row->>field
 from public.console_profiles c where c.id=actor;
 return null;
end $$;
revoke all on function private.record_console_activity() from public,anon,authenticated,service_role;

do $$
declare resource text;
begin
 foreach resource in array array['public.clients','public.partners','public.experts','public.case_studies',
 'public.articles','public.events','public.videos','public.media','public.products','public.orders','public.invoices',
 'public.payments','public.leads','public.newsletter_campaigns','public.newsletter_subscribers','public.console_settings',
 'public.show_pages','public.contestants','public.voting_rounds','public.votes','public.youtube_slots',
 'public.event_passes','public.masterclasses','public.enrollments','public.music_releases',
 'private.class_materials','private.live_classes','private.course_lessons'] loop
 execute format('create trigger log_staff_change after insert or update or delete on %s for each row execute function private.record_console_activity()',resource::regclass);
 end loop;
end $$;

create function public.console_audit(p_query text,p_area text,p_offset integer)
returns table(id uuid,created_at timestamptz,actor_email text,area text,subject text,subject_id text,
 action text,fields text[],previous_value text,new_value text)
language sql stable security definer set search_path='' as $$
 select a.* from (
  select c.id,c.created_at,c.actor_email,c.area,c.subject,c.subject_id,c.action,c.fields,c.previous_value,c.new_value
  from private.console_activity c
  union all
  select h.id,h.created_at,h.actor_email,'access',h.subject_email,h.subject_id::text,h.change_type,'{}'::text[],h.previous_value,h.new_value
  from public.account_audit h
 ) a where (select public.is_owner()) and (p_area='' or a.area=p_area)
 and (p_query='' or strpos(lower(concat_ws(' ',a.actor_email,a.subject,a.subject_id,a.area,a.action,array_to_string(a.fields,' '))),lower(left(p_query,120)))>0)
 order by a.created_at desc,a.id desc limit 26 offset greatest(0,least(p_offset,2500000))
$$;
revoke all on function public.console_audit(text,text,integer) from public,anon,authenticated,service_role;
grant execute on function public.console_audit(text,text,integer) to authenticated;
