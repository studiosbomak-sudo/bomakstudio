-- Keep clients from promoting themselves through a profile update.
create or replace function public.protect_profile_role()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if new.id is distinct from old.id then
    raise exception 'profile id cannot change';
  end if;

  if new.role is distinct from old.role and not private.is_admin() then
    raise exception 'only an admin can change roles';
  end if;

  return new;
end;
$$;

revoke all on function public.protect_profile_role() from public, anon, authenticated;

drop trigger if exists protect_profile_role on public.profiles;

create trigger protect_profile_role
  before update on public.profiles
  for each row execute procedure public.protect_profile_role();
