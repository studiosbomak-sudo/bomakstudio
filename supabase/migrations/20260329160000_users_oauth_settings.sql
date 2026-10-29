-- OAuth provider credentials managed from Studio Control (not Supabase Dashboard).
create table if not exists public.oauth_provider_settings (
  provider text primary key check (provider in ('google', 'github')),
  enabled boolean not null default false,
  client_id text,
  client_secret text,
  updated_at timestamptz not null default now()
);

insert into public.oauth_provider_settings (provider)
values ('google'), ('github')
on conflict (provider) do nothing;

alter table public.oauth_provider_settings enable row level security;

drop policy if exists "Admins manage oauth settings" on public.oauth_provider_settings;
create policy "Admins manage oauth settings"
  on public.oauth_provider_settings
  for all
  to authenticated
  using (private.is_admin())
  with check (private.is_admin());

grant select, insert, update, delete on public.oauth_provider_settings to authenticated;
grant all on public.oauth_provider_settings to service_role;
