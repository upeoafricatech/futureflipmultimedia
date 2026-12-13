-- Stable keys survive season renames and changes in display order.
do $$
declare r record; path text[]; seasons jsonb; n int; key text;
begin
 for r in select * from public.show_pages for update loop
  if r.has_draft then raise exception 'Publish outstanding drafts before upgrading seasons'; end if;
  path := array[case when r.slug='dance-plus' then 'schedule' else 'winners' end,'seasons'];
  seasons:=r.published#>path;
  for n in 0..jsonb_array_length(seasons)-1 loop
   key:=gen_random_uuid()::text;
   seasons:=jsonb_set(seasons,array[n::text,'seasonId'],to_jsonb(key));
  end loop;
  update public.show_pages set published=jsonb_set(r.published,path,seasons),
    draft=jsonb_set(coalesce(r.draft,r.published),path,seasons), revision=r.revision+1 where slug=r.slug;
 end loop;
end $$;

create table public.contestants (
 id uuid primary key default gen_random_uuid(),
 show_slug text not null references public.show_pages(slug),
 season_id uuid not null,
 stage_name text not null check(length(trim(stage_name)) between 1 and 100),
 act_type text not null check ((show_slug='rap-rampage' and act_type in ('Rapper','Group')) or (show_slug='dance-plus' and act_type in ('Solo dancer','Team'))),
 bio text not null check(length(trim(bio)) between 1 and 2500),
 photo_src text not null check (photo_src like '/images/%' or photo_src like 'https://erlcrklipkemhvwaxhjg.supabase.co/storage/v1/object/public/public-media/%'),
 photo_alt text not null check(length(trim(photo_alt)) between 1 and 300),
 video_url text not null default '' check(video_url='' or video_url like 'https://%'),
 consent boolean not null default false,
 published boolean not null default false check(not published or consent),
 sort_order int not null default 0,
 revision int not null default 1,
 created_at timestamptz not null default now()
);
create index contestants_season on public.contestants(show_slug,season_id);
alter table public.contestants enable row level security;
revoke all on public.contestants from anon,authenticated;
grant select on public.contestants to anon,authenticated;
grant insert,update,delete on public.contestants to authenticated;
create policy roster_edit on public.contestants for all to authenticated using ((select public.can_edit())) with check ((select public.can_edit()));
create policy roster_read on public.contestants for select to anon,authenticated using (
 published and consent and coalesce(public.published_show(show_slug)#>'{winners,seasons}',public.published_show(show_slug)#>'{schedule,seasons}') @> jsonb_build_array(jsonb_build_object('seasonId',season_id))
);
create function public.validate_rosters() returns trigger language plpgsql security definer set search_path='' as $$
declare doc jsonb; seasons jsonb;
begin
 if tg_table_name='contestants' then
  select coalesce(draft,published) into doc from public.show_pages where slug=new.show_slug for update;
  seasons:=coalesce(doc#>'{winners,seasons}',doc#>'{schedule,seasons}');
  if not coalesce(seasons @> jsonb_build_array(jsonb_build_object('seasonId',new.season_id)),false) then raise exception 'Unknown season'; end if;
 else
  doc:=coalesce(new.draft,new.published);
  seasons:=coalesce(doc#>'{winners,seasons}',doc#>'{schedule,seasons}');
  if (select count(distinct s->>'seasonId') from jsonb_array_elements(seasons) s)<>jsonb_array_length(seasons)
    or exists(select from public.contestants c where c.show_slug=new.slug and not (seasons @> jsonb_build_array(jsonb_build_object('seasonId',c.season_id))))
  then raise exception 'Move contestants before removing a season'; end if;
 end if;
 return new;
end $$;
revoke all on function public.validate_rosters() from public,anon,authenticated;
create trigger contestant_season before insert or update on public.contestants for each row execute function public.validate_rosters();
create trigger preserve_rosters before update of published,draft on public.show_pages for each row execute function public.validate_rosters();

-- Import any existing Dance Plus profiles once, then retire the embedded list.
insert into public.contestants(show_slug,season_id,stage_name,act_type,bio,photo_src,photo_alt,video_url,consent,published)
 select slug,(s->>'seasonId')::uuid,c->>'stageName',c->>'actType',c->>'bio',c->>'photoSrc',c->>'photoAlt',coalesce(c->>'videoUrl',''),(c->>'consent')::boolean,(c->>'published')::boolean
 from public.show_pages, jsonb_array_elements(draft#>'{schedule,seasons}') s,jsonb_array_elements(s->'contestants') c where slug='dance-plus';
update public.show_pages set draft=jsonb_set(draft,'{schedule,seasons}',(select jsonb_agg(s-'contestants' order by n) from jsonb_array_elements(draft#>'{schedule,seasons}') with ordinality a(s,n))),published=published#-'{schedule,seasons,0,contestants}' where slug='dance-plus';

create table public.masterclasses (
 id uuid primary key default gen_random_uuid(),
 title text not null check(length(trim(title)) between 1 and 150),
 topic text not null check(topic in ('camera-basics','photography','content-creation','audio-and-video-editing','live-streaming','broadcast-set-up','ai-powered-tools')),
 summary text not null check(length(trim(summary)) between 1 and 2000),
 format text not null check(format in ('recorded','live')),
 session_url text not null check(session_url ~ '^https://[^/]+/.+' and (format='live' or session_url ~ '^https://(www\.|m\.)?(youtube\.com/|youtu\.be/)')),
 starts_at timestamptz,
 fee numeric(12,2) not null check(fee>=0 and fee<10000000000),
 currency text not null check(currency ~ '^[A-Z]{3}$'),
 instructions text not null default '' check (fee=0 or length(trim(instructions)) between 1 and 1200),
 capacity int check(capacity>0),
 status text not null default 'draft' check(status in ('draft','open','closed','archived')),
 revision int not null default 1,
 created_at timestamptz not null default now(),
 check (format='recorded' or starts_at is not null)
);
create table public.enrollments (
 id uuid primary key default gen_random_uuid(),
 class_id uuid not null references public.masterclasses(id),
 member_id uuid not null references auth.users(id) on delete cascade,
 email text not null,
 member_name text not null,
 amount numeric(12,2) not null, currency text not null,
 status text not null check (status in ('waitlisted','pending','submitted','confirmed','rejected','cancelled','refunded')),
 method text check(method in ('Orange Money','Afrimoney','Cash')),
 reference text check(length(trim(reference)) between 3 and 100),
 reviewed_by uuid references auth.users(id) on delete set null,
 reviewed_at timestamptz,
 created_at timestamptz not null default now(),
 unique(class_id,member_id)
);
create index class_member on public.enrollments(member_id);
create unique index payment_reference on public.enrollments(method,lower(reference)) where status in ('submitted','confirmed','refunded');
alter table public.masterclasses enable row level security;
alter table public.enrollments enable row level security;
revoke all on public.masterclasses,public.enrollments from anon,authenticated;
grant select,insert,update on public.masterclasses to authenticated;
grant select on public.enrollments to authenticated;
create policy class_edit on public.masterclasses for all to authenticated using ((select public.can_edit())) with check ((select public.can_edit()));
create policy enrollment_read on public.enrollments for select to authenticated using (member_id=(select auth.uid()) or (select public.is_staff()));
create function public.guard_class() returns trigger language plpgsql set search_path='' as $$
begin
 if exists(select from public.enrollments where class_id=old.id) and (old.fee<>new.fee or old.currency<>new.currency or new.status='draft') then
 raise exception 'Keep existing enrolment terms'; end if;
 if new.capacity < (select count(*) from public.enrollments where class_id=old.id and status not in ('waitlisted','cancelled','refunded')) then raise exception 'Reserved seats exceed capacity'; end if;
 return new;
end $$;
create trigger class_terms before update on public.masterclasses for each row execute function public.guard_class();

-- Public catalogue and per-member projection. The URL never enters public page data.
create function public.available_classes() returns table (
 id uuid,title text,topic text,summary text,format text,starts_at timestamptz,fee numeric,currency text,capacity int,status text,instructions text,session_url text,revision int,full_class boolean
) language sql stable security definer set search_path='' as $$
 select c.id,c.title,c.topic,c.summary,c.format,c.starts_at,c.fee,c.currency,c.capacity,c.status,
 case when e.status in ('pending','rejected') then c.instructions end,
 case when e.status='confirmed' and c.status in ('open','closed') and (c.format='recorded' or c.starts_at<=now()) then c.session_url end,c.revision,
 coalesce(c.capacity <= (select count(*) from public.enrollments r where r.class_id=c.id and r.status not in ('cancelled','waitlisted','refunded')),false)
 from public.masterclasses c left join public.enrollments e on e.class_id=c.id and e.member_id=auth.uid() and exists(select from public.profiles p where p.id=e.member_id and p.suspended_at is null)
 where c.status='open' or e.id is not null
 order by c.starts_at nulls last,c.created_at desc
$$;

create function public.enroll_class(p_class uuid,p_revision int) returns text language plpgsql security definer set search_path='' as $$
declare c public.masterclasses; result text; u record;
begin
 select a.email,coalesce(nullif(trim(p.full_name),''),split_part(a.email,'@',1)) as name into u from auth.users a join public.profiles p on p.id=a.id where a.id=auth.uid() and a.email_confirmed_at is not null and p.suspended_at is null;
 if not found or public.is_staff() then raise exception 'Verified member required'; end if;
 select * into c from public.masterclasses where id=p_class and status='open' and revision=p_revision for update;
 if not found then raise exception 'Registration changed'; end if;
 result:=case when c.capacity <= (select count(*) from public.enrollments where class_id=c.id and status not in ('cancelled','waitlisted','refunded')) then 'waitlisted' when c.fee=0 then 'confirmed' else 'pending' end;
 insert into public.enrollments(class_id,member_id,email,member_name,amount,currency,status) values (c.id,auth.uid(),u.email,u.name,c.fee,c.currency,result);
 return result;
end $$;

create function public.submit_class_payment(p_id uuid,p_method text,p_reference text) returns void language plpgsql security definer set search_path='' as $$
begin
 if p_method is null or p_reference is null then raise exception 'Payment details required'; end if;
 update public.enrollments e set reference=trim(p_reference),method=p_method,status='submitted',reviewed_by=null,reviewed_at=null
 where e.id=p_id and e.member_id=auth.uid() and e.status in ('pending','rejected') and e.amount>0
 and exists(select from public.profiles where id=auth.uid() and suspended_at is null)
 and exists(select from public.masterclasses where id=e.class_id and status in ('open','closed'));
 if not found then raise exception 'Cannot submit payment'; end if;
end $$;

create function public.review_enrollment(p_id uuid,p_action text,p_status text) returns void language plpgsql security definer set search_path='' as $$
declare c public.masterclasses; e public.enrollments; result text;
begin
 if not public.can_edit() then raise exception 'Editor required'; end if;
 select * into c from public.masterclasses where id=(select class_id from public.enrollments where id=p_id) for update;
 select * into e from public.enrollments where id=p_id and status=p_status for update;
 if not found then raise exception 'Registration changed'; end if;
 if p_action='admit' and e.status='waitlisted' and c.status in ('open','closed') then
  if c.capacity <= (select count(*) from public.enrollments where class_id=c.id and status not in ('cancelled','waitlisted','refunded')) then raise exception 'Class is full'; end if;
  result:=case when e.amount=0 then 'confirmed' else 'pending' end;
 elsif p_action in ('confirmed','rejected') and e.status='submitted' and c.status in ('open','closed') then result:=p_action;
 elsif p_action='cancelled' and (e.status in ('waitlisted','pending','rejected') or (e.status='confirmed' and e.amount=0)) then result:=p_action;
 elsif p_action='refunded' and e.status='confirmed' and e.amount>0 then result:=p_action;
 else raise exception 'Invalid decision'; end if;
 update public.enrollments set status=result,reviewed_by=auth.uid(),reviewed_at=now() where id=p_id;
end $$;
revoke all on function public.available_classes(),public.enroll_class(uuid,int),public.submit_class_payment(uuid,text,text),public.review_enrollment(uuid,text,text) from public,anon,authenticated;
grant execute on function public.available_classes() to anon,authenticated;
grant execute on function public.enroll_class(uuid,int),public.submit_class_payment(uuid,text,text),public.review_enrollment(uuid,text,text) to authenticated;
