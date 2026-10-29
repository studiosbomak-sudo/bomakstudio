-- Editable marketing page documents (homepage, header, about)
create table public.page_content (
  key text primary key check (key in ('homepage', 'header', 'about')),
  content jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

create or replace function public.set_page_content_updated_at()
returns trigger
language plpgsql
set search_path = public
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger page_content_set_updated_at
  before update on public.page_content
  for each row execute procedure public.set_page_content_updated_at();

alter table public.page_content enable row level security;

create policy "Page content is publicly readable"
  on public.page_content for select
  to anon, authenticated
  using (true);

create policy "Admins manage page content"
  on public.page_content for all
  to authenticated
  using (private.is_admin())
  with check (private.is_admin());

grant select on public.page_content to anon, authenticated;
grant insert, update, delete on public.page_content to authenticated;

-- Seed empty rows; app merges with code defaults until admin saves
insert into public.page_content (key, content)
values
  ('homepage', '{}'::jsonb),
  ('header', '{}'::jsonb),
  ('about', '{}'::jsonb)
on conflict (key) do nothing;
