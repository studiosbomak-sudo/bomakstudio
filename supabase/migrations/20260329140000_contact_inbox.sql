create type public.inquiry_status as enum ('unread', 'read', 'archived');

create table public.contact_inquiries (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  email text not null,
  message text not null,
  status public.inquiry_status not null default 'unread',
  created_at timestamptz not null default now()
);

create table public.contact_replies (
  id uuid primary key default gen_random_uuid(),
  inquiry_id uuid not null references public.contact_inquiries (id) on delete cascade,
  body text not null,
  sent_by uuid references public.profiles (id) on delete set null,
  email_sent boolean not null default false,
  created_at timestamptz not null default now()
);

create index contact_inquiries_status_created_idx
  on public.contact_inquiries (status, created_at desc);

create index contact_replies_inquiry_idx
  on public.contact_replies (inquiry_id, created_at asc);

alter table public.contact_inquiries enable row level security;
alter table public.contact_replies enable row level security;

create policy "Anyone can submit contact inquiries"
  on public.contact_inquiries for insert
  to anon, authenticated
  with check (true);

create policy "Admins read contact inquiries"
  on public.contact_inquiries for select
  to authenticated
  using (private.is_admin());

create policy "Admins update contact inquiries"
  on public.contact_inquiries for update
  to authenticated
  using (private.is_admin())
  with check (private.is_admin());

create policy "Admins manage contact replies"
  on public.contact_replies for all
  to authenticated
  using (private.is_admin())
  with check (private.is_admin());

grant select, insert, update, delete on public.contact_inquiries to authenticated;
grant insert on public.contact_inquiries to anon;
grant select, insert, update, delete on public.contact_replies to authenticated;
