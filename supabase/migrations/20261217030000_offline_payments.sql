-- No row means retain the existing event-specific payment rules until configured.
create function public.offline_options() returns jsonb
language sql stable security definer set search_path='' as $$
 select coalesce((select jsonb_object_agg(k,b.public_config->k->>'instructions')
   from unnest(array['Orange Money','Afrimoney','Cash']) k
   where b.enabled and b.public_config->k->>'enabled'='true'
     and length(trim(b.public_config->k->>'instructions')) between 1 and 600),'{}'::jsonb)
 from public.billing_methods b where id='offline'
$$;
revoke all on function public.offline_options() from public;
grant execute on function public.offline_options() to anon,authenticated,service_role;

create function public.save_offline_options(p_options jsonb) returns void
language plpgsql security definer set search_path='' as $$
declare k text; active boolean:=false;
begin
 if public.is_owner() is not true then raise insufficient_privilege; end if;
 if jsonb_typeof(p_options) is distinct from 'object' or
    p_options - array['Orange Money','Afrimoney','Cash'] <> '{}'::jsonb then raise invalid_parameter_value; end if;
 foreach k in array array['Orange Money','Afrimoney','Cash'] loop
  if jsonb_typeof(p_options->k->'enabled') is distinct from 'boolean'
    or jsonb_typeof(p_options->k->'instructions') is distinct from 'string'
    or length(p_options->k->>'instructions')>600
    or (p_options->k->>'enabled'='true' and (p_options->k->>'instructions') !~ '[^[:space:]]')
    then raise invalid_parameter_value; end if;
  active:=active or p_options->k->>'enabled'='true';
 end loop;
 insert into public.billing_methods(id,enabled,public_config) values ('offline',active,p_options)
 on conflict(id) do update set enabled=excluded.enabled,public_config=excluded.public_config,updated_at=now();
end $$;
revoke all on function public.save_offline_options(jsonb) from public,anon;
grant execute on function public.save_offline_options(jsonb) to authenticated;

-- Keep reservation, pricing, demo and capacity checks intact for both buyer types.
do $$
declare fn regprocedure; def text;
 old_rule text:='if not instant and (p_method is null or not coalesce(p_method=any(e.ticket_methods),false))';
 new_rule text:='if not instant and (p_method is null or not coalesce(public.offline_options() ? p_method,p_method=any(e.ticket_methods),false))';
begin
 foreach fn in array array['public.book_event_pass(uuid,uuid,numeric,text,text)'::regprocedure,
  'public.guest_ticket(text,text,boolean,uuid,uuid,numeric,text,text)'::regprocedure] loop
  def:=pg_get_functiondef(fn);
  if strpos(def,old_rule)=0 then raise exception 'Unexpected ticket function %',fn; end if;
  execute replace(def,old_rule,new_rule);
 end loop;
end $$;

-- Recheck new submissions only. A later settings change must not block staff review.
create function private.check_offline_method() returns trigger
language plpgsql security definer set search_path='' as $$
begin
 if new.method in ('Orange Money','Afrimoney','Cash') and
    (public.offline_options() ? new.method) is false then
  raise exception 'This payment method is unavailable. Refresh checkout.';
 end if;
 return new;
end $$;
revoke all on function private.check_offline_method() from public,anon,authenticated;
create trigger offline_vote before insert on public.votes
 for each row execute function private.check_offline_method();
create trigger offline_class before update of method,reference on public.enrollments
 for each row when (new.status='submitted') execute function private.check_offline_method();
