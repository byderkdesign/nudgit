-- Nudgit: voor/na-screenshots per case
-- Kan veilig opnieuw gedraaid worden.
--
-- Bestanden: Storage-bucket "case-images", pad {user_id}/{case_id}/{uuid}.webp.
-- De browser zet elke afbeelding om naar WebP (max. 2000 px breed). De bucket
-- dwingt type en grootte af, zodat niemand dat kan omzeilen.
-- De bucket is publiek leesbaar (CDN, lang cachen); paden bevatten
-- willekeurige uuid's. Schrijven en verwijderen kan alleen in je eigen map.

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('case-images', 'case-images', true, 1572864, array['image/webp'])
on conflict (id) do update
  set public = excluded.public,
      file_size_limit = excluded.file_size_limit,
      allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "Case-afbeeldingen uploaden in eigen map" on storage.objects;
create policy "Case-afbeeldingen uploaden in eigen map" on storage.objects
  for insert to authenticated
  with check (
    bucket_id = 'case-images'
    and (storage.foldername(name))[1] = (select auth.uid())::text
  );

drop policy if exists "Eigen case-afbeeldingen zien" on storage.objects;
create policy "Eigen case-afbeeldingen zien" on storage.objects
  for select to authenticated
  using (
    bucket_id = 'case-images'
    and (storage.foldername(name))[1] = (select auth.uid())::text
  );

drop policy if exists "Eigen case-afbeeldingen verwijderen" on storage.objects;
create policy "Eigen case-afbeeldingen verwijderen" on storage.objects
  for delete to authenticated
  using (
    bucket_id = 'case-images'
    and (storage.foldername(name))[1] = (select auth.uid())::text
  );

create table if not exists public.case_images (
  id uuid primary key default gen_random_uuid(),
  case_id uuid not null references public.cases (id) on delete cascade,
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  kind text not null check (kind in ('before', 'after')),
  path text not null unique check (char_length(path) <= 300),
  width integer not null check (width between 1 and 2000),
  height integer not null check (height between 1 and 20000),
  created_at timestamptz not null default now()
);

alter table public.case_images enable row level security;

create index if not exists case_images_case_id_idx on public.case_images (case_id, kind, created_at);
create index if not exists case_images_user_id_idx on public.case_images (user_id);

drop trigger if exists case_images_touch_case on public.case_images;
create trigger case_images_touch_case
  after insert or delete on public.case_images
  for each row execute function private.touch_case_from_result();

-- Max. 20 afbeeldingen per case, alleen bij een eigen case.
create or replace function private.can_add_image(p_case_id uuid)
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
     and (select count(*) from public.case_images where case_id = p_case_id) < 20;
$fn$;

revoke all on function private.can_add_image(uuid) from public, anon;
grant execute on function private.can_add_image(uuid) to authenticated;

drop policy if exists "Eigen afbeeldingen lezen" on public.case_images;
create policy "Eigen afbeeldingen lezen" on public.case_images
  for select to authenticated
  using ((select auth.uid()) = user_id);

drop policy if exists "Afbeelding toevoegen aan eigen case" on public.case_images;
create policy "Afbeelding toevoegen aan eigen case" on public.case_images
  for insert to authenticated
  with check (
    (select auth.uid()) = user_id
    and path like (select auth.uid())::text || '/' || case_id::text || '/%'
    and private.can_add_image(case_id)
  );

drop policy if exists "Eigen afbeelding verwijderen" on public.case_images;
create policy "Eigen afbeelding verwijderen" on public.case_images
  for delete to authenticated
  using ((select auth.uid()) = user_id);

revoke all on public.case_images from anon, authenticated;
grant select, delete on public.case_images to authenticated;
grant insert (case_id, kind, path, width, height) on public.case_images to authenticated;
