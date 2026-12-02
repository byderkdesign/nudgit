-- Nudgit: inhoud van een case + welke velden een gebruiker gebruikt
-- Kan veilig opnieuw gedraaid worden. Alleen toevoegingen.

alter table public.cases
  add column if not exists sector text check (char_length(sector) <= 60),
  add column if not exists project_type text
    check (project_type in ('redesign', 'new_site', 'webshop', 'landing', 'other')),
  add column if not exists duration text check (char_length(duration) <= 40),
  add column if not exists problem text check (char_length(problem) <= 2000),
  add column if not exists approach text check (char_length(approach) <= 2000),
  add column if not exists role text check (char_length(role) <= 1000);

-- Filteren per sector komt op de profielpagina.
create index if not exists cases_user_id_sector_idx on public.cases (user_id, sector);

grant insert (sector, project_type, duration, problem, approach, role) on public.cases to authenticated;
grant update (sector, project_type, duration, problem, approach, role) on public.cases to authenticated;

-- Uitgezette velden (alles staat standaard aan, ook velden die later bijkomen).
alter table public.profiles
  add column if not exists disabled_case_fields text[] not null default '{}'
    check (cardinality(disabled_case_fields) <= 20);

grant update (disabled_case_fields) on public.profiles to authenticated;
