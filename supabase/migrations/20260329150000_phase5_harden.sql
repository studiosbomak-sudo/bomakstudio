-- Harden admin bootstrap: no more first-signup-wins
create table public.admin_email_allowlist (
  email text primary key,
  created_at timestamptz not null default now()
);

alter table public.admin_email_allowlist enable row level security;

create policy "Admins manage allowlist"
  on public.admin_email_allowlist for all
  to authenticated
  using (private.is_admin())
  with check (private.is_admin());

grant select, insert, update, delete on public.admin_email_allowlist to authenticated;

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
  return new;
end;
$$;

-- FAQ key + updated_by on page content
alter table public.page_content
  drop constraint if exists page_content_key_check;

alter table public.page_content
  add constraint page_content_key_check
  check (key in ('homepage', 'header', 'about', 'faq'));

alter table public.page_content
  add column if not exists updated_by uuid references public.profiles (id) on delete set null;

insert into public.page_content (key, content)
values ('faq', '{}'::jsonb)
on conflict (key) do nothing;

-- Admin audit log
create table public.admin_audit_log (
  id uuid primary key default gen_random_uuid(),
  actor_id uuid references public.profiles (id) on delete set null,
  action text not null,
  entity text not null,
  entity_id text,
  meta jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create index admin_audit_log_created_idx
  on public.admin_audit_log (created_at desc);

alter table public.admin_audit_log enable row level security;

create policy "Admins read audit log"
  on public.admin_audit_log for select
  to authenticated
  using (private.is_admin());

create policy "Admins insert audit log"
  on public.admin_audit_log for insert
  to authenticated
  with check (private.is_admin());

grant select, insert on public.admin_audit_log to authenticated;
