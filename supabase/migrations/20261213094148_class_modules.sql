-- Keep ordered lessons on the same revision as their class. The public catalogue stays unchanged.
alter table public.masterclasses add column modules jsonb not null default '[]'::jsonb
  check (jsonb_typeof(modules)='array' and jsonb_array_length(modules)<=50);

create function public.my_class_modules()
returns table(class_id uuid, modules jsonb)
language sql stable security definer set search_path='' as $$
 select c.id,c.modules from public.masterclasses c
 join public.available_classes() a on a.id=c.id
 where a.session_url is not null and c.modules <> '[]'::jsonb
$$;
revoke all on function public.my_class_modules() from public,anon;
grant execute on function public.my_class_modules() to authenticated;
