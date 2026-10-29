-- Bomak Studios initial schema
create extension if not exists "pgcrypto";

create type public.user_role as enum ('admin', 'client');
create type public.media_type as enum ('image', 'video');
create type public.order_status as enum ('pending', 'paid', 'cancelled', 'refunded');

create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  email text,
  full_name text,
  avatar_url text,
  role public.user_role not null default 'client',
  created_at timestamptz not null default now()
);

create table public.portfolio_projects (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  slug text not null unique,
  cover_url text not null,
  category text not null default 'Portrait',
  excerpt text,
  body text,
  published boolean not null default false,
  featured boolean not null default false,
  created_at timestamptz not null default now()
);

create table public.media_assets (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references public.portfolio_projects (id) on delete cascade,
  type public.media_type not null default 'image',
  url text not null,
  alt text,
  sort_order int not null default 0
);

create table public.blog_posts (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  slug text not null unique,
  cover_url text,
  excerpt text,
  content text not null default '',
  published boolean not null default false,
  published_at timestamptz,
  created_at timestamptz not null default now()
);

create table public.studio_updates (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  body text not null,
  created_at timestamptz not null default now()
);

create table public.service_packages (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  description text not null default '',
  price_cents int not null check (price_cents >= 0),
  currency text not null default 'usd',
  stripe_price_id text,
  features text[] not null default '{}',
  active boolean not null default true,
  sort_order int not null default 0
);

create table public.orders (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  package_id uuid not null references public.service_packages (id),
  stripe_session_id text unique,
  status public.order_status not null default 'pending',
  amount_cents int not null,
  currency text not null default 'usd',
  created_at timestamptz not null default now()
);

create table public.site_settings (
  id int primary key check (id = 1),
  studio_name text not null default 'Bomak Studios',
  tagline text not null default 'Frames that feel alive.',
  about_blurb text not null default '',
  email text not null default 'hello@bomakstudios.com',
  phone text not null default '',
  address text not null default '',
  instagram text not null default '',
  twitter text not null default '',
  last_webhook_at timestamptz
);

insert into public.site_settings (id, studio_name, tagline, about_blurb, email, phone, address)
values (
  1,
  'Bomak Studios',
  'Frames that feel alive.',
  'Bomak Studios is a contemporary photography practice crafting cinematic portraits, weddings, and brand stories with bold light and deliberate motion.',
  'hello@bomakstudios.com',
  '+1 (555) 014-2088',
  'Studio 4B, Creative District'
);

-- Auth helper: create profile on signup
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, email, full_name, role)
  values (
    new.id,
    new.email,
    coalesce(new.raw_user_meta_data->>'full_name', split_part(new.email, '@', 1)),
    case
      when (new.raw_app_meta_data->>'role') = 'admin' then 'admin'::public.user_role
      when not exists (select 1 from public.profiles where role = 'admin') then 'admin'::public.user_role
      else 'client'::public.user_role
    end
  );
  return new;
end;
$$;

revoke all on function public.handle_new_user() from public, anon, authenticated;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

create schema if not exists private;
grant usage on schema private to postgres, service_role, anon, authenticated;

create or replace function private.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.profiles p
    where p.id = (select auth.uid()) and p.role = 'admin'
  );
$$;

revoke all on function private.is_admin() from public;
grant execute on function private.is_admin() to anon, authenticated, service_role;

alter table public.profiles enable row level security;
alter table public.portfolio_projects enable row level security;
alter table public.media_assets enable row level security;
alter table public.blog_posts enable row level security;
alter table public.studio_updates enable row level security;
alter table public.service_packages enable row level security;
alter table public.orders enable row level security;
alter table public.site_settings enable row level security;

-- Profiles
create policy "Public profiles readable by owner"
  on public.profiles for select
  using (auth.uid() = id or private.is_admin());

create policy "Users update own profile"
  on public.profiles for update
  to authenticated
  using ((select auth.uid()) = id or private.is_admin())
  with check ((select auth.uid()) = id or private.is_admin());

-- Portfolio
create policy "Published portfolio is public"
  on public.portfolio_projects for select
  using (published = true or private.is_admin());

create policy "Admin manages portfolio"
  on public.portfolio_projects for all
  using (private.is_admin())
  with check (private.is_admin());

create policy "Published media is public"
  on public.media_assets for select
  using (
    exists (
      select 1 from public.portfolio_projects p
      where p.id = project_id and (p.published = true or private.is_admin())
    )
  );

create policy "Admin manages media"
  on public.media_assets for all
  using (private.is_admin())
  with check (private.is_admin());

-- Blog
create policy "Published blog is public"
  on public.blog_posts for select
  using (published = true or private.is_admin());

create policy "Admin manages blog"
  on public.blog_posts for all
  using (private.is_admin())
  with check (private.is_admin());

-- Updates (authenticated clients)
create policy "Authenticated read updates"
  on public.studio_updates for select
  to authenticated
  using (true);

create policy "Admin manages updates"
  on public.studio_updates for all
  using (private.is_admin())
  with check (private.is_admin());

-- Packages
create policy "Active packages public"
  on public.service_packages for select
  using (active = true or private.is_admin());

create policy "Admin manages packages"
  on public.service_packages for all
  using (private.is_admin())
  with check (private.is_admin());

-- Orders
create policy "Users read own orders"
  on public.orders for select
  using (auth.uid() = user_id or private.is_admin());

create policy "Users insert own orders"
  on public.orders for insert
  with check (auth.uid() = user_id or private.is_admin());

create policy "Admin update orders"
  on public.orders for update
  to authenticated
  using (private.is_admin())
  with check (private.is_admin());

-- Settings
create policy "Settings readable"
  on public.site_settings for select
  using (true);

create policy "Admin updates settings"
  on public.site_settings for update
  using (private.is_admin())
  with check (private.is_admin());

-- Storage buckets
insert into storage.buckets (id, name, public)
values ('portfolio', 'portfolio', true),
       ('blog', 'blog', true)
on conflict (id) do nothing;

create policy "Public read portfolio media"
  on storage.objects for select
  using (bucket_id in ('portfolio', 'blog'));

create policy "Admin upload portfolio media"
  on storage.objects for insert
  with check (bucket_id in ('portfolio', 'blog') and private.is_admin());

create policy "Admin update portfolio media"
  on storage.objects for update
  using (bucket_id in ('portfolio', 'blog') and private.is_admin())
  with check (bucket_id in ('portfolio', 'blog') and private.is_admin());

create policy "Admin delete portfolio media"
  on storage.objects for delete
  using (bucket_id in ('portfolio', 'blog') and private.is_admin());

grant usage on schema public to anon, authenticated;
grant select on all tables in schema public to anon, authenticated;
grant insert, update, delete on all tables in schema public to authenticated;
grant usage, select on all sequences in schema public to authenticated;
