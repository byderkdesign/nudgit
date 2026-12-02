-- Nudgit: cases en resultaten (MVP), RLS-beveiligd
-- Kan veilig opnieuw gedraaid worden.
--
-- Eigenaar is voorlopig de gebruiker (user_id). Zodra teams er zijn komt er
-- een workspace_id bij (zie instructions.md, "Cases meenemen").
-- Publiceren (status) kan de gebruiker nog niet zelf wijzigen: dat komt
-- samen met de plan-limieten, zodat RLS die kan afdwingen.

create table if not exists public.cases (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  title text not null check (char_length(title) between 1 and 120),
  client_name text check (char_length(client_name) <= 120),
  website_url text check (
    char_length(website_url) <= 500 and website_url ~* '^https?://[^\s]+$'
  ),
  status text not null default 'draft' check (status in ('draft', 'published')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.cases enable row level security;

create index if not exists cases_user_id_updated_at_idx
  on public.cases (user_id, updated_at desc);

drop trigger if exists cases_set_updated_at on public.cases;
create trigger cases_set_updated_at
  before update on public.cases
  for each row execute function private.set_updated_at();

create table if not exists public.case_results (
  id uuid primary key default gen_random_uuid(),
  case_id uuid not null references public.cases (id) on delete cascade,
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  label text not null check (char_length(label) between 1 and 80),
  unit text not null default 'percent'
    check (unit in ('percent', 'euro', 'number', 'seconds')),
  before_value numeric(14, 2) not null check (abs(before_value) < 1e12),
  after_value numeric(14, 2) not null check (abs(after_value) < 1e12),
  higher_is_better boolean not null default true,
  period text check (char_length(period) <= 80),
  created_at timestamptz not null default now()
);

alter table public.case_results enable row level security;

create index if not exists case_results_case_id_idx
  on public.case_results (case_id, created_at);
create index if not exists case_results_user_id_idx
  on public.case_results (user_id);

-- Een nieuw of gewijzigd resultaat telt als wijziging van de case.
create or replace function private.touch_case_from_result()
returns trigger
language plpgsql
security definer
set search_path = ''
as $fn$
begin
  update public.cases
     set updated_at = now()
   where id = coalesce(new.case_id, old.case_id);
  return null;
end;
$fn$;

drop trigger if exists case_results_touch_case on public.case_results;
create trigger case_results_touch_case
  after insert or update or delete on public.case_results
  for each row execute function private.touch_case_from_result();

-- Misbruikgrens (geen plan-limiet): max. 500 cases per gebruiker.
create or replace function private.case_count_below_cap()
returns boolean
language sql
stable
security definer
set search_path = ''
as $fn$
  select count(*) < 500 from public.cases where user_id = (select auth.uid());
$fn$;

-- Max. 12 resultaten per case, alleen bij een eigen case.
create or replace function private.can_add_result(p_case_id uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $fn$
  select exists (
           select 1 from public.cases
            where id = p_case_id and user_id = (select auth.uid())
         )
     and (select count(*) from public.case_results where case_id = p_case_id) < 12;
$fn$;

-- Policies roepen deze helpers aan, dus ingelogde gebruikers hebben usage op
-- het schema nodig. Het schema is niet via de API bereikbaar en alle andere
-- functies erin blijven dicht (triggers hebben geen execute-recht nodig).
grant usage on schema private to authenticated;
revoke execute on all functions in schema private from public, anon, authenticated;
alter default privileges in schema private revoke execute on functions from public;
revoke all on function private.case_count_below_cap() from public, anon;
revoke all on function private.can_add_result(uuid) from public, anon;
grant execute on function private.case_count_below_cap() to authenticated;
grant execute on function private.can_add_result(uuid) to authenticated;

-- Policies: cases
drop policy if exists "Eigen cases lezen" on public.cases;
create policy "Eigen cases lezen" on public.cases
  for select to authenticated
  using ((select auth.uid()) = user_id);

drop policy if exists "Eigen case aanmaken" on public.cases;
create policy "Eigen case aanmaken" on public.cases
  for insert to authenticated
  with check ((select auth.uid()) = user_id and (select private.case_count_below_cap()));

drop policy if exists "Eigen case bijwerken" on public.cases;
create policy "Eigen case bijwerken" on public.cases
  for update to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

drop policy if exists "Eigen case verwijderen" on public.cases;
create policy "Eigen case verwijderen" on public.cases
  for delete to authenticated
  using ((select auth.uid()) = user_id);

-- Policies: resultaten
drop policy if exists "Eigen resultaten lezen" on public.case_results;
create policy "Eigen resultaten lezen" on public.case_results
  for select to authenticated
  using ((select auth.uid()) = user_id);

drop policy if exists "Resultaat toevoegen aan eigen case" on public.case_results;
create policy "Resultaat toevoegen aan eigen case" on public.case_results
  for insert to authenticated
  with check ((select auth.uid()) = user_id and private.can_add_result(case_id));

drop policy if exists "Eigen resultaat verwijderen" on public.case_results;
create policy "Eigen resultaat verwijderen" on public.case_results
  for delete to authenticated
  using ((select auth.uid()) = user_id);

-- Minimale rechten: user_id, status en tijdstempels zijn niet door de client te zetten.
revoke all on public.cases from anon, authenticated;
grant select, delete on public.cases to authenticated;
grant insert (title, client_name, website_url) on public.cases to authenticated;
grant update (title, client_name, website_url) on public.cases to authenticated;

revoke all on public.case_results from anon, authenticated;
grant select, delete on public.case_results to authenticated;
grant insert (case_id, label, unit, before_value, after_value, higher_is_better, period)
  on public.case_results to authenticated;
