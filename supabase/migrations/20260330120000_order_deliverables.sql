-- Client order deliverables, 60-day retention, notification prefs

create type public.delivery_status as enum ('draft', 'published', 'expired');

create table public.order_deliveries (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null unique references public.orders (id) on delete cascade,
  user_id uuid not null references public.profiles (id) on delete cascade,
  status public.delivery_status not null default 'draft',
  published_at timestamptz,
  expires_at timestamptz,
  notified_ready_at timestamptz,
  expiry_warned_7d_at timestamptz,
  expiry_warned_1d_at timestamptz,
  created_at timestamptz not null default now()
);

create index order_deliveries_user_idx on public.order_deliveries (user_id);
create index order_deliveries_expires_idx
  on public.order_deliveries (expires_at)
  where status = 'published';

create table public.order_deliverable_files (
  id uuid primary key default gen_random_uuid(),
  delivery_id uuid not null references public.order_deliveries (id) on delete cascade,
  type public.media_type not null default 'image',
  storage_path text not null,
  file_name text not null,
  mime_type text not null,
  size_bytes bigint not null default 0,
  alt text,
  sort_order int not null default 0,
  created_at timestamptz not null default now()
);

create index order_deliverable_files_delivery_idx
  on public.order_deliverable_files (delivery_id, sort_order);

create table public.notification_settings (
  id int primary key check (id = 1),
  email_order_paid boolean not null default true,
  email_delivery_ready boolean not null default true,
  email_expiry_warning boolean not null default true,
  email_contact_inquiry boolean not null default true,
  reply_to_override text,
  updated_at timestamptz not null default now()
);

insert into public.notification_settings (id)
values (1)
on conflict (id) do nothing;

create table public.notification_preferences (
  user_id uuid primary key references public.profiles (id) on delete cascade,
  email_order_paid boolean not null default true,
  email_delivery_ready boolean not null default true,
  email_expiry_warning boolean not null default true,
  updated_at timestamptz not null default now()
);

-- Seed prefs for existing users
insert into public.notification_preferences (user_id)
select id from public.profiles
on conflict (user_id) do nothing;

-- Create prefs on signup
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
      when exists (
        select 1
        from public.admin_email_allowlist a
        where lower(a.email) = lower(new.email)
      ) then 'admin'::public.user_role
      else 'client'::public.user_role
    end
  );

  insert into public.notification_preferences (user_id)
  values (new.id)
  on conflict (user_id) do nothing;

  return new;
end;
$$;

alter table public.order_deliveries enable row level security;
alter table public.order_deliverable_files enable row level security;
alter table public.notification_settings enable row level security;
alter table public.notification_preferences enable row level security;

-- Deliveries: owners can read own rows (UI gates draft/expired); admins full
create policy "Clients read own published deliveries"
  on public.order_deliveries for select
  to authenticated
  using (
    private.is_admin()
    or user_id = (select auth.uid())
  );

create policy "Admins manage deliveries"
  on public.order_deliveries for all
  to authenticated
  using (private.is_admin())
  with check (private.is_admin());

-- Files: clients only when parent delivery is published and not expired
create policy "Clients read own deliverable files"
  on public.order_deliverable_files for select
  to authenticated
  using (
    private.is_admin()
    or exists (
      select 1
      from public.order_deliveries d
      where d.id = delivery_id
        and d.user_id = (select auth.uid())
        and d.status = 'published'
        and d.expires_at is not null
        and d.expires_at > now()
    )
  );

create policy "Admins manage deliverable files"
  on public.order_deliverable_files for all
  to authenticated
  using (private.is_admin())
  with check (private.is_admin());

-- Notification settings
create policy "Admins read notification settings"
  on public.notification_settings for select
  to authenticated
  using (private.is_admin());

create policy "Admins update notification settings"
  on public.notification_settings for update
  to authenticated
  using (private.is_admin())
  with check (private.is_admin());

-- Notification preferences
create policy "Users read own notification preferences"
  on public.notification_preferences for select
  to authenticated
  using (user_id = (select auth.uid()) or private.is_admin());

create policy "Users update own notification preferences"
  on public.notification_preferences for update
  to authenticated
  using (user_id = (select auth.uid()) or private.is_admin())
  with check (user_id = (select auth.uid()) or private.is_admin());

create policy "Users insert own notification preferences"
  on public.notification_preferences for insert
  to authenticated
  with check (user_id = (select auth.uid()) or private.is_admin());

-- Private deliverables bucket (no public read)
insert into storage.buckets (id, name, public)
values ('deliverables', 'deliverables', false)
on conflict (id) do nothing;

create policy "Admin upload deliverables"
  on storage.objects for insert
  with check (bucket_id = 'deliverables' and private.is_admin());

create policy "Admin update deliverables"
  on storage.objects for update
  using (bucket_id = 'deliverables' and private.is_admin())
  with check (bucket_id = 'deliverables' and private.is_admin());

create policy "Admin delete deliverables"
  on storage.objects for delete
  using (bucket_id = 'deliverables' and private.is_admin());

-- Studio update announcing client galleries
insert into public.studio_updates (title, body)
values (
  'Your private gallery is ready',
  'Delivered photos and videos now appear in your dashboard under Orders. Galleries stay available for 60 days after we publish them—download favorites or the full set before they expire. Manage email alerts anytime in Profile.'
);

grant select, insert, update, delete on public.order_deliveries to authenticated;
grant select, insert, update, delete on public.order_deliverable_files to authenticated;
grant select, update on public.notification_settings to authenticated;
grant select, insert, update on public.notification_preferences to authenticated;
