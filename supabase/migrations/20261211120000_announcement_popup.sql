-- Global toggle for site + client-dashboard announcement popup
alter table public.site_settings
  add column if not exists announcement_popup_enabled boolean not null default false;
