-- All paid tickets use Billing, including existing events with manual-only lists.
-- Keep the price, identity, capacity and demo checks in the reservation function.
do $migration$
declare
  definition text := pg_get_functiondef('private.reserve_ticket(uuid,uuid,uuid,numeric,text,text,text)'::regprocedure);
  previous text := $old$not coalesce('Monime'=any(e.ticket_methods),false)$old$;
  replacement text := $new$not public.hosted_enabled(p_mode) or not exists (
    select 1 from public.billing_methods where id = 'monime_' || p_mode and enabled
  )$new$;
begin
  if strpos(definition, previous) = 0 then
    raise exception 'Unexpected ticket reservation rules';
  end if;
  execute replace(definition, previous, replacement);
end
$migration$;
