-- Nudgit: profielen (1 per gebruiker), RLS-beveiligd
-- Kan veilig opnieuw gedraaid worden.

-- Hulpfunctie: updated_at automatisch bijwerken
create or replace function private.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $fn$
begin
  new.updated_at = now();
  return new;
end;
$fn$;

create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  full_name text check (char_length(full_name) <= 120),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- RLS staat al automatisch aan, maar expliciet is duidelijker
alter table public.profiles enable row level security;

drop trigger if exists profiles_set_updated_at on public.profiles;
create trigger profiles_set_updated_at
  before update on public.profiles
  for each row execute function private.set_updated_at();

-- Policies: alleen je eigen profiel lezen en bijwerken
drop policy if exists "Eigen profiel lezen" on public.profiles;
create policy "Eigen profiel lezen" on public.profiles
  for select to authenticated
  using ((select auth.uid()) = id);

drop policy if exists "Eigen profiel bijwerken" on public.profiles;
create policy "Eigen profiel bijwerken" on public.profiles
  for update to authenticated
  using ((select auth.uid()) = id)
  with check ((select auth.uid()) = id);

-- Geen insert/delete policies: profielen worden aangemaakt door de trigger
-- hieronder en verwijderd via ON DELETE CASCADE.
-- Minimale rechten: anon niets, ingelogde gebruikers alleen lezen + naam wijzigen
revoke all on public.profiles from anon, authenticated;
grant select on public.profiles to authenticated;
grant update (full_name) on public.profiles to authenticated;

-- Profiel automatisch aanmaken bij registratie
create or replace function private.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $fn$
begin
  insert into public.profiles (id, full_name)
  values (new.id, nullif(trim(new.raw_user_meta_data ->> 'full_name'), ''))
  on conflict (id) do nothing;
  return new;
end;
$fn$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function private.handle_new_user();
