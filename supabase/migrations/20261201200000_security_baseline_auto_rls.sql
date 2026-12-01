-- Nudgit: beveiligingsbasis (v2)
create schema if not exists private;
revoke all on schema private from public, anon, authenticated;

create or replace function private.enforce_rls_on_new_tables()
returns event_trigger
language plpgsql
security definer
set search_path = ''
as $fn$
declare
  obj record;
begin
  for obj in select * from pg_event_trigger_ddl_commands() loop
    if obj.object_type = 'table' and obj.schema_name = 'public' then
      execute format('alter table %s enable row level security', obj.object_identity);
    end if;
  end loop;
end;
$fn$;

drop event trigger if exists enforce_rls_on_new_tables;

create event trigger enforce_rls_on_new_tables
  on ddl_command_end
  when tag in ('CREATE TABLE')
  execute function private.enforce_rls_on_new_tables();

alter default privileges in schema public revoke execute on functions from public;
alter default privileges in schema public revoke execute on functions from anon;
