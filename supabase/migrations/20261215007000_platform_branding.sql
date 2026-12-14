-- A versioned directory in public-media with 192, 512 and maskable PNGs.
-- Keep the existing singleton, owner-only update policy and audit trigger.
alter table public.console_settings add column icon_path text
  check (icon_path ~ '^brand/icons/[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$');
