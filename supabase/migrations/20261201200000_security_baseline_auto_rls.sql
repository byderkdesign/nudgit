-- Nudgit: beveiligingsbasis
-- 1) Afgeschermd schema voor interne functies
create schema if not exists private;
revoke all on schema private from public, anon, authenticated;

-- 2) RLS automatisch aan op elke nieuwe tabel in public
create or replace function private.enforce_rls_on_new_tables()
returns event_trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  obj record;
begin
  for obj in
    select * from pg_event_trigger_ddl_commands()
    where command_tag in ('CREATE TABLE', 'CREATE TABLE AS', 'SELECT INTO')
      and object_type = 'table'
  loop
    if obj.schema_name = 'public' then
      execute format('alter table %s enable row level security', obj.object_identity);
    end if;
  end loop;
end;
$$;

drop event trigger if exists enforce_rls_on_new_tables;
create event trigger enforce_rls_on_new_tables
  on ddl_command_end
  when tag in ('CREATE TABLE', 'CREATE TABLE AS', 'SELECT INTO')
  execute function private.enforce_rls_on_new_tables();

-- 3) Nieuwe functies in public niet standaard aanroepbaar voor anonieme bezoekers
alter default privileges in schema public revoke execute on functions from public;
alter default privileges in schema public revoke execute on functions from anon;
