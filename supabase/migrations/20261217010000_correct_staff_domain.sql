create or replace function public.staff_domain(address text)
returns boolean language sql immutable set search_path = '' as $$
  select coalesce(lower(address) ~ '^[^@[:space:]]+@(futureflipmultimedia[.]com|averissystems[.]com|upeoafricatechnologies[.]co[.]ke|altruistechluminarycenter[.]org)$', false);
$$;
