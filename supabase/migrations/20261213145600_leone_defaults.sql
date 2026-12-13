alter table public.orders drop constraint orders_currency_check,
 alter column currency set default 'SLE',
 add constraint orders_currency_check check(currency in ('SLE','USD')) not valid;
alter table public.events drop constraint events_currency_check,
 alter column currency set default 'SLE',
 add constraint events_currency_check check(currency in ('SLE','USD')) not valid;
alter table public.products drop constraint products_currency_check,
 alter column currency set default 'SLE',
 add constraint products_currency_check check(currency in ('SLE','USD')) not valid;
