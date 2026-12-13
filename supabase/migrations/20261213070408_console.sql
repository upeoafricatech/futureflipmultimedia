-- Company platform schema, rebuilt from the previous Supabase project.

create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path to 'public'
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create table public.console_profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  email text not null unique,
  full_name text not null default '',
  role text not null default 'editor' check (role = any (array['owner', 'editor', 'sales'])),
  locale text not null default 'en',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Membership and staff access are separate. Never infer ownership from signup order.
create function public.staff_domain(address text) returns boolean language sql immutable set search_path = '' as $$
  select coalesce(lower(address) ~ '^[^@[:space:]]+@(futureflipmultimedia[.]com|averissystems[.]com|upeoafricatechnologies[.]co[.]ke)$', false);
$$;

create function public.staff_role() returns text language sql stable security definer set search_path = '' as $$
  select c.role from public.console_profiles c
  join auth.users u on u.id = c.id
  join public.profiles m on m.id = c.id
  where c.id = auth.uid() and u.email_confirmed_at is not null
    and m.suspended_at is null and lower(u.email) = lower(c.email)
    and public.staff_domain(u.email);
$$;
create function public.is_staff() returns boolean language sql stable set search_path = '' as $$
  select public.staff_role() is not null;
$$;
create function public.is_owner() returns boolean language sql stable set search_path = '' as $$
  select coalesce(public.staff_role() = 'owner',false);
$$;
create function public.can_edit() returns boolean language sql stable set search_path = '' as $$
  select coalesce(public.staff_role() in ('owner','editor'),false);
$$;
create function public.register_console_staff() returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if tg_op = 'INSERT' and new.raw_user_meta_data->>'console_signup' = 'true' and not public.staff_domain(new.email) then
    raise exception 'Staff domain required';
  end if;
  if new.email_confirmed_at is not null and public.staff_domain(new.email) then
    insert into public.console_profiles(id,email,full_name,role)
    values (new.id,lower(new.email),coalesce(new.raw_user_meta_data->>'full_name',split_part(new.email,'@',1)),'editor')
    on conflict do nothing;
  end if;
  return new;
end;
$$;
revoke all on function public.register_console_staff() from public, anon, authenticated;
create trigger register_console_staff after insert or update of email_confirmed_at,email on auth.users
  for each row execute function public.register_console_staff();
insert into public.console_profiles(id,email,full_name,role)
select id, lower(email), coalesce(raw_user_meta_data->>'full_name',split_part(email,'@',1)), 'editor'
from auth.users where email_confirmed_at is not null and public.staff_domain(email) on conflict do nothing;

revoke update on public.profiles from public, anon, authenticated;
grant update(full_name,avatar_url,phone,district,age_group) on public.profiles to authenticated;

create table public.console_settings (
  id integer primary key default 1 check (id = 1),
  cal_com_embed_url text,
  gtm_id text,
  social_publish_webhook_url text,
  google_review_url text,
  linkedin_url text,
  x_url text,
  github_url text,
  locale text not null default 'en',
  updated_at timestamptz not null default now(),
  legal_name text,
  trading_name text,
  phone text,
  public_email text,
  address_line text,
  logo_path text,
  invoice_prefix text not null default 'FF',
  invoice_next_number integer not null default 1,
  kra_pin text,
  vat_percent numeric,
  payment_note text,
  autoresponder_enabled boolean not null default true,
  autoresponder_hours integer not null default 24,
  autoresponder_subject text,
  autoresponder_body text
);

create or replace function public.next_invoice_number()
returns text
language plpgsql
security definer
set search_path to 'public'
as $$
declare
  prefix text;
  n integer;
  year text;
begin
  if not is_staff() then
    raise exception 'Not allowed';
  end if;
  year := to_char(timezone('Africa/Freetown', now()), 'YYYY');
  select coalesce(nullif(invoice_prefix, ''), 'FF'), coalesce(invoice_next_number, 1)
    into prefix, n
  from public.console_settings where id = 1 for update;
  update public.console_settings set invoice_next_number = n + 1 where id = 1;
  return prefix || '-' || year || '-' || lpad(n::text, 4, '0');
end;
$$;

create table public.leads (
  id uuid primary key default gen_random_uuid(),
  source text not null check (source = any (array['contact_form', 'inquiry'])),
  name text not null,
  email text not null,
  phone text,
  company text,
  services text[] not null default '{}',
  stage text,
  timeline text,
  budget text,
  message text,
  status text not null default 'new' check (status = any (array['new', 'contacted', 'qualified', 'won', 'lost'])),
  notes text,
  locale text not null default 'en',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  created_by uuid references public.console_profiles (id) on delete set null
);

create index leads_created_at_idx on public.leads (created_at desc);
create index leads_status_idx on public.leads (status);

create table public.clients (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique,
  logo_path text,
  url text,
  featured boolean not null default false,
  sort_order integer not null default 0,
  locale text not null default 'en',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  created_by uuid references public.console_profiles (id) on delete set null,
  billing_email text,
  phone text,
  kra_pin text
);

create table public.partners (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique,
  logo_path text,
  url text,
  relationship text not null default 'other' check (relationship = any (array['official_dev_partner', 'technology', 'other'])),
  blurb text not null default '',
  featured boolean not null default false,
  sort_order integer not null default 0,
  locale text not null default 'en',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  created_by uuid references public.console_profiles (id) on delete set null
);

create table public.case_studies (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  slug text not null unique,
  client_id uuid references public.clients (id) on delete set null,
  summary text not null default '',
  body text not null default '',
  industry text,
  services text[] not null default '{}',
  outcomes text[] not null default '{}',
  cover_path text,
  gallery text[] not null default '{}',
  video_url text,
  featured boolean not null default false,
  published_at timestamptz,
  locale text not null default 'en',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  created_by uuid references public.console_profiles (id) on delete set null
);

create table public.articles (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  slug text not null unique,
  excerpt text not null default '',
  body text not null default '',
  cover_path text,
  tags text[] not null default '{}',
  audience text not null default 'general' check (audience = any (array['founders', 'general'])),
  published_at timestamptz,
  locale text not null default 'en',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  created_by uuid references public.console_profiles (id) on delete set null
);

create table public.products (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  slug text not null unique,
  type text not null check (type = any (array['plugin', 'download', 'saas'])),
  price_kes integer not null default 0,
  description text not null default '',
  version text,
  file_path text,
  changelog text,
  cover_path text,
  published boolean not null default false,
  locale text not null default 'en',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  created_by uuid references public.console_profiles (id) on delete set null
);

create table public.events (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  slug text not null unique,
  summary text not null default '',
  body text not null default '',
  venue text,
  mode text not null default 'in_person' check (mode = any (array['in_person', 'online', 'hybrid'])),
  starts_at timestamptz not null,
  ends_at timestamptz,
  cover_path text,
  capacity integer,
  published_at timestamptz,
  locale text not null default 'en',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  created_by uuid references public.console_profiles (id) on delete set null
);

create table public.ticket_types (
  id uuid primary key default gen_random_uuid(),
  event_id uuid not null references public.events (id) on delete cascade,
  name text not null,
  price_kes numeric not null default 0,
  quota integer,
  sort_order integer not null default 0
);

create table public.videos (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  provider text not null check (provider = any (array['youtube', 'vimeo', 'file'])),
  url text,
  storage_path text,
  case_study_id uuid references public.case_studies (id) on delete set null,
  product_id uuid references public.products (id) on delete set null,
  published_at timestamptz,
  locale text not null default 'en',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  created_by uuid references public.console_profiles (id) on delete set null
);

create table public.orders (
  id uuid primary key default gen_random_uuid(),
  email text not null,
  phone text,
  product_id uuid references public.products (id),
  amount_kes integer not null,
  provider text not null default 'intasend',
  provider_ref text,
  status text not null default 'pending' check (status = any (array['pending', 'paid', 'failed'])),
  download_expires_at timestamptz,
  locale text not null default 'en',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  kind text not null default 'product',
  event_id uuid references public.events (id) on delete set null,
  ticket_type_id uuid references public.ticket_types (id) on delete set null,
  attendee_name text
);

create index orders_created_at_idx on public.orders (created_at desc);

create table public.invoices (
  id uuid primary key default gen_random_uuid(),
  number text not null unique,
  client_id uuid references public.clients (id) on delete set null,
  lead_id uuid references public.leads (id) on delete set null,
  bill_name text not null,
  bill_email text not null,
  bill_phone text,
  bill_company text,
  status text not null default 'draft' check (status = any (array['draft', 'sent', 'paid', 'void'])),
  notes text,
  payment_note text,
  subtotal_kes numeric not null default 0,
  vat_percent numeric,
  vat_kes numeric not null default 0,
  total_kes numeric not null default 0,
  sent_at timestamptz,
  paid_at timestamptz,
  provider_ref text,
  created_by uuid references public.console_profiles (id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  from_block text,
  bill_to_block text,
  ship_to text,
  issued_on date,
  due_on date,
  po_number text,
  thank_you text,
  discount_kes numeric not null default 0,
  discount_percent numeric,
  shipping_kes numeric not null default 0,
  amount_paid_kes numeric not null default 0
);

comment on column public.invoices.notes is 'Service specifications shown on the invoice document.';
comment on column public.invoices.from_block is 'Editable from/sender address block.';
comment on column public.invoices.bill_to_block is 'Editable bill-to block on the invoice document.';

create table public.invoice_items (
  id uuid primary key default gen_random_uuid(),
  invoice_id uuid not null references public.invoices (id) on delete cascade,
  description text not null,
  qty numeric not null default 1,
  unit_kes numeric not null default 0,
  line_kes numeric not null default 0,
  sort_order integer not null default 0
);

create table public.payments (
  id uuid primary key default gen_random_uuid(),
  order_id uuid references public.orders (id) on delete cascade,
  provider text not null default 'intasend',
  result text,
  payload jsonb not null default '{}',
  locale text not null default 'en',
  created_at timestamptz not null default now(),
  invoice_id uuid references public.invoices (id) on delete set null
);

create table public.media (
  id uuid primary key default gen_random_uuid(),
  storage_path text not null,
  bucket text not null default 'public-media',
  alt text not null default '',
  kind text not null check (kind = any (array['image', 'video', 'file'])),
  locale text not null default 'en',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  created_by uuid references public.console_profiles (id) on delete set null
);

create table public.notifications (
  id uuid primary key default gen_random_uuid(),
  type text not null,
  title text not null,
  body text not null default '',
  href text,
  read_at timestamptz,
  created_at timestamptz not null default now()
);

create table public.email_log (
  id uuid primary key default gen_random_uuid(),
  to_email text not null,
  template text not null,
  subject text not null,
  lead_id uuid references public.leads (id) on delete set null,
  order_id uuid references public.orders (id) on delete set null,
  invoice_id uuid references public.invoices (id) on delete set null,
  resend_id text,
  created_at timestamptz not null default now()
);

create trigger profiles_updated_at before update on public.console_profiles for each row execute function public.set_updated_at();
create trigger site_settings_updated_at before update on public.console_settings for each row execute function public.set_updated_at();
create trigger leads_updated_at before update on public.leads for each row execute function public.set_updated_at();
create trigger clients_updated_at before update on public.clients for each row execute function public.set_updated_at();
create trigger partners_updated_at before update on public.partners for each row execute function public.set_updated_at();
create trigger case_studies_updated_at before update on public.case_studies for each row execute function public.set_updated_at();
create trigger articles_updated_at before update on public.articles for each row execute function public.set_updated_at();
create trigger products_updated_at before update on public.products for each row execute function public.set_updated_at();
create trigger events_updated_at before update on public.events for each row execute function public.set_updated_at();
create trigger videos_updated_at before update on public.videos for each row execute function public.set_updated_at();
create trigger orders_updated_at before update on public.orders for each row execute function public.set_updated_at();
create trigger invoices_updated_at before update on public.invoices for each row execute function public.set_updated_at();
create trigger media_updated_at before update on public.media for each row execute function public.set_updated_at();

revoke all on function public.set_updated_at() from public, anon, authenticated;
revoke all on function public.next_invoice_number() from public, anon;
grant execute on function public.next_invoice_number() to authenticated;
grant execute on function public.is_staff() to anon, authenticated, service_role;
grant execute on function public.is_owner() to anon, authenticated, service_role;
grant execute on function public.can_edit() to anon, authenticated, service_role;
grant execute on function public.staff_role() to anon, authenticated, service_role;

alter table public.console_profiles enable row level security;
alter table public.console_settings enable row level security;
alter table public.leads enable row level security;
alter table public.clients enable row level security;
alter table public.partners enable row level security;
alter table public.case_studies enable row level security;
alter table public.articles enable row level security;
alter table public.products enable row level security;
alter table public.events enable row level security;
alter table public.ticket_types enable row level security;
alter table public.videos enable row level security;
alter table public.orders enable row level security;
alter table public.invoices enable row level security;
alter table public.invoice_items enable row level security;
alter table public.payments enable row level security;
alter table public.media enable row level security;
alter table public.notifications enable row level security;
alter table public.email_log enable row level security;

create policy profiles_select_own on public.console_profiles for select to authenticated using (id = auth.uid());
create policy profiles_select_staff on public.console_profiles for select to authenticated using (is_staff());
create policy profiles_update_owner on public.console_profiles for update to authenticated using (is_owner()) with check (is_owner());
create policy profiles_update_self on public.console_profiles for update to authenticated
  using (id = auth.uid())
  with check (id = auth.uid() and role = public.staff_role());

create policy settings_select_public on public.console_settings for select to anon, authenticated using (true);
create policy settings_update_owner on public.console_settings for update to authenticated using (is_owner()) with check (is_owner());

create policy leads_insert_public on public.leads for insert to anon, authenticated with check (status = 'new' and notes is null);
create policy leads_select_staff on public.leads for select to authenticated using (is_staff());
create policy leads_update_staff on public.leads for update to authenticated using (is_staff()) with check (is_staff());

create policy clients_select_public on public.clients for select to anon, authenticated using (true);
create policy clients_write_editors on public.clients for all to authenticated using (can_edit()) with check (can_edit());

create policy partners_select_public on public.partners for select to anon, authenticated using (true);
create policy partners_write_editors on public.partners for all to authenticated using (can_edit()) with check (can_edit());

create policy case_studies_select_public on public.case_studies for select to anon, authenticated using (published_at is not null or is_staff());
create policy case_studies_write_editors on public.case_studies for all to authenticated using (can_edit()) with check (can_edit());

create policy articles_select_public on public.articles for select to anon, authenticated using (published_at is not null or is_staff());
create policy articles_write_editors on public.articles for all to authenticated using (can_edit()) with check (can_edit());

create policy products_select_public on public.products for select to anon, authenticated using (published = true or is_staff());
create policy products_write_editors on public.products for all to authenticated using (can_edit()) with check (can_edit());

create policy events_select_public on public.events for select to anon, authenticated using (published_at is not null or is_staff());
create policy events_write_editors on public.events for all to authenticated using (can_edit()) with check (can_edit());

create policy ticket_types_select_public on public.ticket_types for select to anon, authenticated
  using (exists (select 1 from public.events e where e.id = ticket_types.event_id and (e.published_at is not null or is_staff())));
create policy ticket_types_write_editors on public.ticket_types for all to authenticated using (can_edit()) with check (can_edit());

create policy videos_select_public on public.videos for select to anon, authenticated using (published_at is not null or is_staff());
create policy videos_write_editors on public.videos for all to authenticated using (can_edit()) with check (can_edit());

create policy orders_insert_public on public.orders for insert to anon, authenticated with check (status = 'pending');
create policy orders_select_staff on public.orders for select to authenticated using (is_staff());
create policy orders_update_staff on public.orders for update to authenticated using (can_edit()) with check (can_edit());

create policy invoices_staff on public.invoices for all to authenticated using (is_staff()) with check (is_staff());
create policy invoice_items_staff on public.invoice_items for all to authenticated using (is_staff()) with check (is_staff());

create policy payments_insert_staff on public.payments for insert to authenticated with check (is_staff());
create policy payments_select_staff on public.payments for select to authenticated using (is_staff());

create policy media_select_staff on public.media for select to authenticated using (is_staff());
create policy media_write_editors on public.media for all to authenticated using (can_edit()) with check (can_edit());

create policy notifications_staff on public.notifications for all to authenticated using (is_staff()) with check (is_staff());
create policy email_log_staff on public.email_log for all to authenticated using (is_staff()) with check (is_staff());

insert into storage.buckets (id, name, public, file_size_limit)
values
  ('public-media', 'public-media', true, 10485760),
  ('product-files', 'product-files', false, 52428800);

create policy media_bucket_public_read on storage.objects for select to anon, authenticated using (bucket_id = 'public-media');
create policy product_files_staff_read on storage.objects for select to authenticated using (bucket_id = 'product-files' and is_staff());
create policy media_bucket_staff_write on storage.objects for insert to authenticated with check (bucket_id = any (array['public-media', 'product-files']) and can_edit());
create policy media_bucket_staff_update on storage.objects for update to authenticated
  using (bucket_id = any (array['public-media', 'product-files']) and can_edit())
  with check (bucket_id = any (array['public-media', 'product-files']) and can_edit());
create policy media_bucket_staff_delete on storage.objects for delete to authenticated
  using (bucket_id = any (array['public-media', 'product-files']) and can_edit());

-- Console rebuild: inquiry details, lead activity, blog SEO, event ticketing, desk shortcuts.

-- Inquiries -----------------------------------------------------------------

alter table public.leads
  add column if not exists details jsonb not null default '{}'::jsonb,
  add column if not exists page_url text,
  add column if not exists referrer text,
  add column if not exists utm jsonb not null default '{}'::jsonb,
  add column if not exists assigned_to uuid references public.console_profiles (id) on delete set null,
  add column if not exists last_contacted_at timestamptz;

alter table public.leads drop constraint if exists leads_source_check;
alter table public.leads
  add constraint leads_source_check
  check (source = any (array['contact_form', 'inquiry', 'founders', 'event']));

create table if not exists public.lead_activity (
  id uuid primary key default gen_random_uuid(),
  lead_id uuid not null references public.leads (id) on delete cascade,
  kind text not null check (kind = any (array['note', 'status', 'email', 'call', 'meeting'])),
  body text not null default '',
  created_by uuid references public.console_profiles (id) on delete set null default auth.uid(),
  created_at timestamptz not null default now()
);

create index if not exists lead_activity_lead_idx on public.lead_activity (lead_id, created_at desc);

alter table public.lead_activity enable row level security;

create policy lead_activity_staff on public.lead_activity for all to authenticated
  using (is_staff()) with check (is_staff());

-- Blog ----------------------------------------------------------------------

alter table public.articles
  add column if not exists meta_title text,
  add column if not exists meta_description text,
  add column if not exists focus_keyword text,
  add column if not exists keywords text[] not null default '{}',
  add column if not exists canonical_url text,
  add column if not exists og_image_path text,
  add column if not exists noindex boolean not null default false,
  add column if not exists category text,
  add column if not exists author_name text,
  add column if not exists reading_minutes integer,
  add column if not exists seo_score integer,
  add column if not exists gallery text[] not null default '{}',
  add column if not exists featured boolean not null default false;

create index if not exists articles_published_idx on public.articles (published_at desc) where published_at is not null;

-- Events and ticketing --------------------------------------------------------

alter table public.events
  add column if not exists category text,
  add column if not exists speakers jsonb not null default '[]'::jsonb,
  add column if not exists agenda jsonb not null default '[]'::jsonb,
  add column if not exists gallery text[] not null default '{}',
  add column if not exists registration_closes_at timestamptz,
  add column if not exists meta_title text,
  add column if not exists meta_description text;

alter table public.ticket_types
  add column if not exists description text not null default '',
  add column if not exists sales_start timestamptz,
  add column if not exists sales_end timestamptz,
  add column if not exists max_per_order integer not null default 10;

alter table public.orders
  add column if not exists quantity integer not null default 1 check (quantity > 0),
  add column if not exists ticket_code text unique,
  add column if not exists checked_in_at timestamptz,
  add column if not exists attendee_company text;

create index if not exists orders_event_idx on public.orders (event_id) where event_id is not null;

create or replace function public.create_ticket_order(
  p_event_id uuid,
  p_ticket_type_id uuid,
  p_quantity integer,
  p_email text,
  p_phone text,
  p_name text,
  p_company text default null
)
returns table (order_id uuid, order_status text, amount_kes integer, ticket_code text)
language plpgsql
security definer
set search_path to 'public'
as $$
#variable_conflict use_column
declare
  ev public.events%rowtype;
  tt public.ticket_types%rowtype;
  qty integer := greatest(coalesce(p_quantity, 1), 1);
  held_type integer;
  held_event integer;
  total integer;
  code text;
  new_id uuid;
  is_free boolean;
begin
  select * into ev from public.events where id = p_event_id and published_at is not null for update;
  if not found then raise exception 'event_not_found'; end if;
  if ev.starts_at < now() - interval '12 hours' then raise exception 'event_over'; end if;
  if ev.registration_closes_at is not null and ev.registration_closes_at < now() then
    raise exception 'registration_closed';
  end if;

  select * into tt from public.ticket_types where id = p_ticket_type_id and event_id = ev.id;
  if not found then raise exception 'ticket_not_found'; end if;
  if tt.sales_start is not null and tt.sales_start > now() then raise exception 'sales_not_open'; end if;
  if tt.sales_end is not null and tt.sales_end < now() then raise exception 'sales_closed'; end if;
  if qty > coalesce(tt.max_per_order, 10) then raise exception 'too_many'; end if;

  select coalesce(sum(o.quantity), 0) into held_type from public.orders o
    where o.ticket_type_id = tt.id and o.status in ('pending', 'paid');
  if tt.quota is not null and held_type + qty > tt.quota then raise exception 'sold_out'; end if;

  select coalesce(sum(o.quantity), 0) into held_event from public.orders o
    where o.event_id = ev.id and o.kind = 'ticket' and o.status in ('pending', 'paid');
  if ev.capacity is not null and held_event + qty > ev.capacity then raise exception 'at_capacity'; end if;

  total := (tt.price_kes * qty)::integer;
  is_free := total <= 0;
  code := 'FF-' || upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 8));

  insert into public.orders (
    email, phone, amount_kes, provider, status, kind, event_id, ticket_type_id,
    attendee_name, attendee_company, quantity, ticket_code
  ) values (
    lower(trim(p_email)), p_phone, total, 'intasend',
    case when is_free then 'paid' else 'pending' end,
    'ticket', ev.id, tt.id, nullif(trim(p_name), ''), nullif(trim(p_company), ''), qty, code
  ) returning id into new_id;

  return query select new_id, case when is_free then 'paid' else 'pending' end, total, code;
end;
$$;

revoke all on function public.create_ticket_order(uuid, uuid, integer, text, text, text, text) from public;
grant execute on function public.create_ticket_order(uuid, uuid, integer, text, text, text, text) to anon, authenticated, service_role;

create or replace function public.ticket_order_status(p_order_id uuid)
returns table (order_status text, ticket_code text, event_title text, quantity integer)
language sql
stable
security definer
set search_path to 'public'
as $$
  select o.status,
         case when o.status = 'paid' then o.ticket_code else null end,
         e.title,
         o.quantity
  from public.orders o
  left join public.events e on e.id = o.event_id
  where o.id = p_order_id and o.kind = 'ticket';
$$;

revoke all on function public.ticket_order_status(uuid) from public;
grant execute on function public.ticket_order_status(uuid) to anon, authenticated, service_role;

create or replace view public.event_ticket_stats
with (security_invoker = true) as
select
  tt.event_id,
  tt.id as ticket_type_id,
  coalesce(sum(o.quantity) filter (where o.status = 'paid'), 0)::integer as sold,
  coalesce(sum(o.quantity) filter (where o.status = 'pending'), 0)::integer as held,
  coalesce(sum(o.amount_kes) filter (where o.status = 'paid'), 0)::integer as revenue_kes,
  coalesce(sum(o.quantity) filter (where o.checked_in_at is not null), 0)::integer as checked_in
from public.ticket_types tt
left join public.orders o on o.ticket_type_id = tt.id and o.kind = 'ticket'
group by tt.event_id, tt.id;

grant select on public.event_ticket_stats to authenticated, service_role;

-- Desk ----------------------------------------------------------------------

alter table public.console_profiles
  add column if not exists shortcuts text[] not null default '{}';

create index if not exists orders_status_idx on public.orders (status);
create index if not exists orders_product_idx on public.orders (product_id) where product_id is not null;
create index if not exists payments_order_idx on public.payments (order_id) where order_id is not null;
create index if not exists payments_invoice_idx on public.payments (invoice_id) where invoice_id is not null;

create or replace function public.keep_one_owner()
returns trigger
language plpgsql
security definer
set search_path to 'public'
as $$
begin
  if old.role = 'owner' and (tg_op = 'DELETE' or new.role <> 'owner') then
    if not exists (select 1 from public.console_profiles where role = 'owner' and id <> old.id) then
      raise exception 'The desk needs at least one owner.';
    end if;
  end if;
  return case when tg_op = 'DELETE' then old else new end;
end;
$$;

revoke all on function public.keep_one_owner() from public, anon, authenticated;

drop trigger if exists profiles_keep_one_owner on public.console_profiles;
create trigger profiles_keep_one_owner
before update of role or delete on public.console_profiles
for each row execute function public.keep_one_owner();

-- Unpaid orders hold seats for 15 minutes; public availability; staff check-in.

create or replace function public.ticket_holds(p_event_ids uuid[])
returns table (event_id uuid, ticket_type_id uuid, taken integer)
language sql
stable
security definer
set search_path to 'public'
as $$
  select tt.event_id,
         tt.id,
         coalesce(sum(o.quantity) filter (
           where o.status = 'paid'
              or (o.status = 'pending' and o.created_at > now() - interval '15 minutes')
         ), 0)::integer
  from public.ticket_types tt
  join public.events e on e.id = tt.event_id and (e.published_at is not null or is_staff())
  left join public.orders o on o.ticket_type_id = tt.id and o.kind = 'ticket'
  where tt.event_id = any (p_event_ids)
  group by tt.event_id, tt.id;
$$;

revoke all on function public.ticket_holds(uuid[]) from public;
grant execute on function public.ticket_holds(uuid[]) to anon, authenticated, service_role;

create or replace view public.event_ticket_stats
with (security_invoker = true) as
select
  tt.event_id,
  tt.id as ticket_type_id,
  coalesce(sum(o.quantity) filter (where o.status = 'paid'), 0)::integer as sold,
  coalesce(sum(o.quantity) filter (
    where o.status = 'pending' and o.created_at > now() - interval '15 minutes'
  ), 0)::integer as held,
  coalesce(sum(o.amount_kes) filter (where o.status = 'paid'), 0)::integer as revenue_kes,
  coalesce(sum(o.quantity) filter (where o.checked_in_at is not null), 0)::integer as checked_in
from public.ticket_types tt
left join public.orders o on o.ticket_type_id = tt.id and o.kind = 'ticket'
group by tt.event_id, tt.id;

create or replace function public.check_in_ticket(p_order_id uuid, p_checked_in boolean)
returns timestamptz
language plpgsql
security definer
set search_path to 'public'
as $$
declare
  stamp timestamptz := case when p_checked_in then now() else null end;
begin
  if not is_staff() then raise exception 'Not allowed'; end if;
  update public.orders
     set checked_in_at = stamp
   where id = p_order_id and kind = 'ticket' and status = 'paid';
  if not found then raise exception 'ticket_not_found'; end if;
  return stamp;
end;
$$;

revoke all on function public.check_in_ticket(uuid, boolean) from public, anon;
grant execute on function public.check_in_ticket(uuid, boolean) to authenticated, service_role;

create or replace function public.create_ticket_order(
  p_event_id uuid,
  p_ticket_type_id uuid,
  p_quantity integer,
  p_email text,
  p_phone text,
  p_name text,
  p_company text default null
)
returns table (order_id uuid, order_status text, amount_kes integer, ticket_code text)
language plpgsql
security definer
set search_path to 'public'
as $$
#variable_conflict use_column
declare
  ev public.events%rowtype;
  tt public.ticket_types%rowtype;
  qty integer := greatest(coalesce(p_quantity, 1), 1);
  held_type integer;
  held_event integer;
  total integer;
  code text;
  new_id uuid;
  is_free boolean;
begin
  select * into ev from public.events where id = p_event_id and published_at is not null for update;
  if not found then raise exception 'event_not_found'; end if;
  if ev.starts_at < now() - interval '12 hours' then raise exception 'event_over'; end if;
  if ev.registration_closes_at is not null and ev.registration_closes_at < now() then
    raise exception 'registration_closed';
  end if;

  select * into tt from public.ticket_types where id = p_ticket_type_id and event_id = ev.id;
  if not found then raise exception 'ticket_not_found'; end if;
  if tt.sales_start is not null and tt.sales_start > now() then raise exception 'sales_not_open'; end if;
  if tt.sales_end is not null and tt.sales_end < now() then raise exception 'sales_closed'; end if;
  if qty > coalesce(tt.max_per_order, 10) then raise exception 'too_many'; end if;

  select coalesce(sum(o.quantity), 0) into held_type from public.orders o
    where o.ticket_type_id = tt.id and (o.status = 'paid' or (o.status = 'pending' and o.created_at > now() - interval '15 minutes'));
  if tt.quota is not null and held_type + qty > tt.quota then raise exception 'sold_out'; end if;

  select coalesce(sum(o.quantity), 0) into held_event from public.orders o
    where o.event_id = ev.id and o.kind = 'ticket' and (o.status = 'paid' or (o.status = 'pending' and o.created_at > now() - interval '15 minutes'));
  if ev.capacity is not null and held_event + qty > ev.capacity then raise exception 'at_capacity'; end if;

  total := (tt.price_kes * qty)::integer;
  is_free := total <= 0;
  code := 'FF-' || upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 8));

  insert into public.orders (
    email, phone, amount_kes, provider, status, kind, event_id, ticket_type_id,
    attendee_name, attendee_company, quantity, ticket_code
  ) values (
    lower(trim(p_email)), p_phone, total, 'intasend',
    case when is_free then 'paid' else 'pending' end,
    'ticket', ev.id, tt.id, nullif(trim(p_name), ''), nullif(trim(p_company), ''), qty, code
  ) returning id into new_id;

  return query select new_id, case when is_free then 'paid' else 'pending' end, total, code;
end;
$$;

drop policy if exists articles_select_public on public.articles;
create policy articles_select_public on public.articles for select to anon, authenticated
  using ((published_at is not null and published_at <= now()) or is_staff());

alter table public.case_studies
  add column if not exists project_year integer check (project_year between 2000 and 2100),
  add column if not exists project_url text,
  add column if not exists role text,
  add column if not exists tech_stack text[] not null default '{}',
  add column if not exists testimonial_quote text,
  add column if not exists testimonial_author text,
  add column if not exists testimonial_title text,
  add column if not exists sort_order integer not null default 0,
  add column if not exists meta_title text,
  add column if not exists meta_description text;

create index if not exists case_studies_public_idx
  on public.case_studies (featured desc, sort_order, published_at desc)
  where published_at is not null;

create table public.experts (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique,
  title text not null default '',
  discipline text not null default 'engineering' check (discipline = any (array['leadership','engineering','design','marketing'])),
  bio text not null default '',
  photo_path text,
  sort_order integer not null default 0,
  published boolean not null default false,
  locale text not null default 'en',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  created_by uuid references public.console_profiles (id) on delete set null
);

create trigger experts_updated_at
  before update on public.experts
  for each row execute function public.set_updated_at();

alter table public.experts enable row level security;

create policy experts_select_public
  on public.experts for select
  to anon, authenticated
  using (published = true);

create policy experts_select_staff
  on public.experts for select
  to authenticated
  using (is_staff());

create policy experts_write_editors
  on public.experts for all
  to authenticated
  using (can_edit())
  with check (can_edit());

grant select on public.experts to anon;
grant select, insert, update, delete on public.experts to authenticated, service_role;

alter table public.media
  add column if not exists title text not null default '',
  add column if not exists caption text not null default '',
  add column if not exists description text not null default '';

alter table public.articles
  add column if not exists deleted_at timestamptz;

create index if not exists articles_active_updated_idx
  on public.articles (updated_at desc)
  where deleted_at is null;

drop policy if exists articles_select_public on public.articles;
create policy articles_select_public on public.articles
  for select to anon, authenticated
  using (
    (deleted_at is null and published_at is not null and published_at <= now())
    or is_staff()
  );

create table public.newsletter_subscribers (
  id uuid primary key default gen_random_uuid(),
  email text not null,
  status text not null default 'subscribed' check (status = any (array['subscribed', 'unsubscribed'])),
  source text not null default 'footer' check (source = any (array['footer', 'console'])),
  created_at timestamptz not null default now(),
  unsubscribed_at timestamptz,
  constraint newsletter_subscribers_email_key unique (email),
  constraint newsletter_subscribers_email_lower check (email = lower(email))
);

create index newsletter_subscribers_status_created_idx
  on public.newsletter_subscribers (status, created_at desc);

alter table public.newsletter_subscribers enable row level security;

create policy newsletter_select_staff
  on public.newsletter_subscribers for select
  to authenticated
  using (is_staff());

create policy newsletter_write_staff
  on public.newsletter_subscribers for all
  to authenticated
  using (is_staff())
  with check (is_staff());

grant select, insert, update, delete on public.newsletter_subscribers to authenticated, service_role;

alter table public.case_studies
  add column if not exists confidential boolean not null default false;

comment on column public.case_studies.confidential is
  'When true, the public site lists the project without the client name, testimonial, or live preview.';

alter table public.newsletter_subscribers
  add column if not exists unsubscribe_token uuid not null default gen_random_uuid();

create unique index if not exists newsletter_subscribers_unsubscribe_token_idx
  on public.newsletter_subscribers (unsubscribe_token);

create table if not exists public.newsletter_campaigns (
  id uuid primary key default gen_random_uuid(),
  kind text not null check (kind = any (array['article', 'event', 'note'])),
  subject text not null,
  intro text not null default '',
  link_url text,
  link_label text,
  sent_count integer not null default 0,
  failed_count integer not null default 0,
  created_by uuid references public.console_profiles (id),
  created_at timestamptz not null default now()
);

alter table public.newsletter_campaigns enable row level security;

create policy newsletter_campaigns_select_staff
  on public.newsletter_campaigns for select
  to authenticated
  using (is_staff());

create policy newsletter_campaigns_insert_editors
  on public.newsletter_campaigns for insert
  to authenticated
  with check (
    exists (
      select 1 from public.console_profiles
      where console_profiles.id = auth.uid()
        and console_profiles.role = any (array['owner', 'editor'])
    )
  );

grant select, insert on public.newsletter_campaigns to authenticated, service_role;

alter table public.console_settings
  add column if not exists google_site_verification text,
  add column if not exists bing_site_verification text,
  add column if not exists baidu_site_verification text,
  add column if not exists yandex_site_verification text,
  add column if not exists facebook_domain_verification text,
  add column if not exists meta_pixel_id text,
  add column if not exists google_ads_id text,
  add column if not exists thank_you_note text;

alter table public.experts
  add column if not exists email text,
  add column if not exists linkedin_url text,
  add column if not exists x_url text,
  add column if not exists facebook_url text,
  add column if not exists instagram_url text,
  add column if not exists github_url text;

-- Soft trash for the content desks, plus the signed-in person's photo and login sessions.

alter table public.experts add column if not exists deleted_at timestamptz;
alter table public.case_studies add column if not exists deleted_at timestamptz;
alter table public.clients add column if not exists deleted_at timestamptz;
alter table public.partners add column if not exists deleted_at timestamptz;
alter table public.videos add column if not exists deleted_at timestamptz;
alter table public.products add column if not exists deleted_at timestamptz;
alter table public.events add column if not exists deleted_at timestamptz;

create index if not exists experts_deleted_at_idx on public.experts (deleted_at);
create index if not exists case_studies_deleted_at_idx on public.case_studies (deleted_at);
create index if not exists clients_deleted_at_idx on public.clients (deleted_at);
create index if not exists partners_deleted_at_idx on public.partners (deleted_at);
create index if not exists videos_deleted_at_idx on public.videos (deleted_at);
create index if not exists products_deleted_at_idx on public.products (deleted_at);
create index if not exists events_deleted_at_idx on public.events (deleted_at);

alter table public.console_profiles add column if not exists avatar_path text;
alter table public.articles add column if not exists author_id uuid references public.console_profiles (id) on delete set null;
alter table public.articles add column if not exists author_photo_path text;

create table if not exists public.staff_session_places (
  session_id uuid primary key,
  user_id uuid not null references public.console_profiles (id) on delete cascade,
  place text not null,
  device text not null default '',
  first_seen_at timestamptz not null default now(),
  last_seen_at timestamptz not null default now()
);

alter table public.staff_session_places enable row level security;

drop policy if exists staff_session_places_select on public.staff_session_places;
create policy staff_session_places_select on public.staff_session_places
  for select to authenticated using (user_id = auth.uid());

drop policy if exists staff_session_places_insert on public.staff_session_places;
create policy staff_session_places_insert on public.staff_session_places
  for insert to authenticated with check (user_id = auth.uid());

drop policy if exists staff_session_places_update on public.staff_session_places;
create policy staff_session_places_update on public.staff_session_places
  for update to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());

grant select, insert, update on public.staff_session_places to authenticated;

-- Public reads hide the trash. Staff keep a separate policy, or the same policy still lets staff through.
drop policy if exists experts_select_public on public.experts;
create policy experts_select_public on public.experts
  for select to anon, authenticated
  using (published = true and deleted_at is null);

drop policy if exists clients_select_public on public.clients;
create policy clients_select_public on public.clients
  for select to anon, authenticated
  using (deleted_at is null);

drop policy if exists clients_select_staff on public.clients;
create policy clients_select_staff on public.clients
  for select to authenticated
  using (is_staff());

drop policy if exists partners_select_public on public.partners;
create policy partners_select_public on public.partners
  for select to anon, authenticated
  using (deleted_at is null);

drop policy if exists partners_select_staff on public.partners;
create policy partners_select_staff on public.partners
  for select to authenticated
  using (is_staff());

drop policy if exists case_studies_select_public on public.case_studies;
create policy case_studies_select_public on public.case_studies
  for select to anon, authenticated
  using ((published_at is not null and deleted_at is null) or is_staff());

drop policy if exists products_select_public on public.products;
create policy products_select_public on public.products
  for select to anon, authenticated
  using ((published = true and deleted_at is null) or is_staff());

drop policy if exists events_select_public on public.events;
create policy events_select_public on public.events
  for select to anon, authenticated
  using ((published_at is not null and deleted_at is null) or is_staff());

drop policy if exists videos_select_public on public.videos;
create policy videos_select_public on public.videos
  for select to anon, authenticated
  using ((published_at is not null and deleted_at is null) or is_staff());

create or replace function public.my_login_sessions()
returns table (
  id uuid,
  user_agent text,
  ip text,
  created_at timestamptz,
  updated_at timestamptz,
  place text,
  device text
)
language sql
stable
security definer
set search_path = public
as $$
  select s.id, s.user_agent, host(s.ip), s.created_at, s.updated_at, p.place, p.device
  from auth.sessions s
  left join public.staff_session_places p on p.session_id = s.id and p.user_id = s.user_id
  where s.user_id = auth.uid()
  order by s.updated_at desc;
$$;

create or replace function public.revoke_my_session(target uuid)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  if auth.uid() is null or target is null then
    return;
  end if;
  delete from auth.sessions where id = target and user_id = auth.uid();
  delete from public.staff_session_places where session_id = target and user_id = auth.uid();
end;
$$;

revoke all on function public.my_login_sessions() from public;
revoke all on function public.revoke_my_session(uuid) from public;
grant execute on function public.my_login_sessions() to authenticated;
grant execute on function public.revoke_my_session(uuid) to authenticated;

-- Payment methods for invoices. Secrets live in a table with no client access.

create table if not exists public.billing_methods (
  id text primary key,
  enabled boolean not null default false,
  public_config jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

create table if not exists public.billing_secrets (
  method_id text primary key references public.billing_methods (id) on delete cascade,
  ciphertext text not null,
  updated_at timestamptz not null default now()
);

alter table public.billing_methods enable row level security;
alter table public.billing_secrets enable row level security;

revoke all on public.billing_methods from anon, authenticated;
revoke all on public.billing_secrets from anon, authenticated;
grant select on public.billing_methods to authenticated;

drop policy if exists billing_methods_owner_select on public.billing_methods;
create policy billing_methods_owner_select on public.billing_methods
  for select to authenticated
  using (public.is_owner());

insert into public.billing_methods (id) values ('mpesa'), ('card'), ('airtel'), ('paypal'), ('bank')
on conflict (id) do nothing;

alter table public.products
  add column if not exists promo_price_kes integer,
  add column if not exists promo_label text,
  add column if not exists promo_starts_at timestamptz,
  add column if not exists promo_ends_at timestamptz;

alter table public.products drop constraint if exists products_promo_price_check;
alter table public.products
  add constraint products_promo_price_check
  check (promo_price_kes is null or (promo_price_kes >= 0 and promo_price_kes < price_kes));

alter table public.products drop constraint if exists products_promo_window_check;
alter table public.products
  add constraint products_promo_window_check
  check (promo_starts_at is null or promo_ends_at is null or promo_ends_at > promo_starts_at);

alter table public.ticket_types
  add column if not exists promo_price_kes integer,
  add column if not exists promo_label text,
  add column if not exists promo_starts_at timestamptz,
  add column if not exists promo_ends_at timestamptz;

alter table public.ticket_types drop constraint if exists ticket_types_promo_price_check;
alter table public.ticket_types
  add constraint ticket_types_promo_price_check
  check (promo_price_kes is null or (promo_price_kes >= 0 and promo_price_kes < price_kes));

alter table public.ticket_types drop constraint if exists ticket_types_promo_window_check;
alter table public.ticket_types
  add constraint ticket_types_promo_window_check
  check (promo_starts_at is null or promo_ends_at is null or promo_ends_at > promo_starts_at);

create or replace function public.create_ticket_order(
  p_event_id uuid,
  p_ticket_type_id uuid,
  p_quantity integer,
  p_email text,
  p_phone text,
  p_name text,
  p_company text default null
)
returns table (order_id uuid, order_status text, amount_kes integer, ticket_code text)
language plpgsql
security definer
set search_path to 'public'
as $$
#variable_conflict use_column
declare
  ev public.events%rowtype;
  tt public.ticket_types%rowtype;
  qty integer := greatest(coalesce(p_quantity, 1), 1);
  held_type integer;
  held_event integer;
  unit integer;
  total integer;
  code text;
  new_id uuid;
  is_free boolean;
begin
  select * into ev from public.events where id = p_event_id and published_at is not null for update;
  if not found then raise exception 'event_not_found'; end if;
  if ev.starts_at < now() - interval '12 hours' then raise exception 'event_over'; end if;
  if ev.registration_closes_at is not null and ev.registration_closes_at < now() then
    raise exception 'registration_closed';
  end if;

  select * into tt from public.ticket_types where id = p_ticket_type_id and event_id = ev.id;
  if not found then raise exception 'ticket_not_found'; end if;
  if tt.sales_start is not null and tt.sales_start > now() then raise exception 'sales_not_open'; end if;
  if tt.sales_end is not null and tt.sales_end < now() then raise exception 'sales_closed'; end if;
  if qty > coalesce(tt.max_per_order, 10) then raise exception 'too_many'; end if;

  select coalesce(sum(o.quantity), 0) into held_type from public.orders o
    where o.ticket_type_id = tt.id and (o.status = 'paid' or (o.status = 'pending' and o.created_at > now() - interval '15 minutes'));
  if tt.quota is not null and held_type + qty > tt.quota then raise exception 'sold_out'; end if;

  select coalesce(sum(o.quantity), 0) into held_event from public.orders o
    where o.event_id = ev.id and o.kind = 'ticket' and (o.status = 'paid' or (o.status = 'pending' and o.created_at > now() - interval '15 minutes'));
  if ev.capacity is not null and held_event + qty > ev.capacity then raise exception 'at_capacity'; end if;

  unit := tt.price_kes;
  if tt.promo_price_kes is not null
     and tt.promo_price_kes >= 0
     and tt.promo_price_kes < tt.price_kes
     and (tt.promo_starts_at is null or tt.promo_starts_at <= now())
     and (tt.promo_ends_at is null or tt.promo_ends_at > now())
  then
    unit := tt.promo_price_kes;
  end if;

  total := (unit * qty)::integer;
  is_free := total <= 0;
  code := 'FF-' || upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 8));

  insert into public.orders (
    email, phone, amount_kes, provider, status, kind, event_id, ticket_type_id,
    attendee_name, attendee_company, quantity, ticket_code
  ) values (
    lower(trim(p_email)), p_phone, total, 'intasend',
    case when is_free then 'paid' else 'pending' end,
    'ticket', ev.id, tt.id, nullif(trim(p_name), ''), nullif(trim(p_company), ''), qty, code
  ) returning id into new_id;

  return query select new_id, case when is_free then 'paid' else 'pending' end, total, code;
end;
$$;

alter table public.products
  add column if not exists price_tiers jsonb not null default '[]'::jsonb;

alter table public.orders
  add column if not exists tier_label text;

alter table public.products
  add column if not exists currency text not null default 'KES';

alter table public.products
  drop constraint if exists products_currency_check;

alter table public.products
  add constraint products_currency_check check (currency in ('KES', 'USD'));

alter table public.events
  add column if not exists currency text not null default 'KES';

alter table public.events
  drop constraint if exists events_currency_check;

alter table public.events
  add constraint events_currency_check check (currency in ('KES', 'USD'));

alter table public.orders
  add column if not exists currency text not null default 'KES';

alter table public.orders
  drop constraint if exists orders_currency_check;

alter table public.orders
  add constraint orders_currency_check check (currency in ('KES', 'USD'));

alter table public.products
  add column if not exists gallery text[] not null default '{}';

alter table public.orders
  add column if not exists website_url text,
  add column if not exists list_amount integer,
  add column if not exists fx_rate numeric,
  add column if not exists batch_id uuid;

create index if not exists orders_batch_id_idx on public.orders (batch_id);

alter table public.newsletter_subscribers drop constraint if exists newsletter_subscribers_source_check;
alter table public.newsletter_subscribers
  add constraint newsletter_subscribers_source_check
  check (source = any (array['footer', 'console', 'checkout']));

alter table public.console_settings
  add column if not exists google_analytics_id text;

alter table public.console_settings
  add column if not exists google_adsense_account text;

insert into public.console_settings(id) values (1) on conflict do nothing;
-- Imported tables are private until dedicated public projections are defined.
do $$
declare t text;
begin
  foreach t in array array['console_profiles', 'console_settings', 'leads', 'clients', 'partners', 'case_studies', 'articles', 'products', 'events', 'ticket_types', 'videos', 'orders', 'invoices', 'invoice_items', 'payments', 'media', 'notifications', 'email_log', 'lead_activity', 'experts', 'newsletter_subscribers', 'newsletter_campaigns', 'staff_session_places', 'billing_methods', 'billing_secrets'] loop
    execute format('alter table public.%I enable row level security',t);
    execute format('revoke all on public.%I from public, anon, authenticated',t);
    execute format('grant select,insert,update,delete on public.%I to authenticated, service_role',t);
    execute format('create policy verified_staff on public.%I as restrictive for all to authenticated using ((select public.is_staff())) with check ((select public.is_staff()))',t);
  end loop;
end;
$$;
revoke update on public.console_profiles from authenticated;
grant update(full_name,role,locale,avatar_path,shortcuts) on public.console_profiles to authenticated;
revoke all on function public.create_ticket_order(uuid, uuid, integer, text, text, text, text),
 public.ticket_order_status(uuid), public.ticket_holds(uuid[]) from public,anon,authenticated;
grant execute on function public.create_ticket_order(uuid, uuid, integer, text, text, text, text),
 public.ticket_order_status(uuid), public.ticket_holds(uuid[]) to service_role;

revoke all on public.billing_secrets from anon, authenticated;
revoke insert,update,delete on public.billing_methods from authenticated;

-- Existing public contact submissions feed the console inbox.
create function public.route_enquiry() returns trigger language plpgsql security definer set search_path = '' as $$
begin
  insert into public.leads(id,source,name,email,phone,services,message,created_at)
  values(new.id,'contact_form',new.name,case when position('@' in new.contact)>0 then new.contact else '' end,
    case when position('@' in new.contact)=0 then new.contact end,array[new.topic],new.message,new.created_at)
  on conflict (id) do nothing;
  return new;
end;
$$;
revoke all on function public.route_enquiry() from public,anon,authenticated;
create trigger console_inbox after insert on public.enquiries for each row execute function public.route_enquiry();
insert into public.leads(id,source,name,email,phone,services,message,created_at)
select id,'contact_form',name,case when position('@' in contact)>0 then contact else '' end,
  case when position('@' in contact)=0 then contact end,array[topic],message,created_at from public.enquiries
on conflict (id) do nothing;
