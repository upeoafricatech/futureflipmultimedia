-- Public pages need only the active marks, in the order chosen by staff.
create function public.partner_logos()
returns table(id uuid,name text,url text,logo_path text)
language sql stable security definer set search_path='' as $$
 select p.id,p.name,p.url,p.logo_path from public.partners p
 where p.deleted_at is null order by p.sort_order,p.name,p.id
$$;
revoke all on function public.partner_logos() from public,anon,authenticated,service_role;
grant execute on function public.partner_logos() to anon,authenticated;
