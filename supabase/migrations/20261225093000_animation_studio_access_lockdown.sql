-- Animation studio: lock the browser roles out of the studio's tables (defence in depth).
--
-- WHAT THIS CHANGES. Privileges only. No row, column, table, policy, function or storage object is
-- created, changed or removed, and nothing is dropped.
--   • anon (a visitor with no sign-in): ALL privileges on the eight animation_* tables are revoked.
--   • authenticated (any signed-in account): INSERT, UPDATE, DELETE, TRUNCATE, REFERENCES and
--     TRIGGER on those tables are revoked. SELECT is KEPT on the seven tables the admin-read
--     policies use (20260824120000 grants it), so the admin panel's read access is unchanged.
--     On animation_rate_limits, which has no admin policy, everything is revoked (as before).
--   • PUBLIC: all privileges on the eight tables are revoked.
--
-- WHY. The studio's website routes reach these tables only through the service-role client, which
-- this migration does not touch. RLS already refuses the browser roles every row, because no
-- policy grants them anything but the admin read. But Supabase gives anon and authenticated full
-- privileges on every new table in the public schema by default, and TRUNCATE is not subject to
-- RLS at all. With these revokes, the browser roles hold no write privilege at all, so a
-- permissive policy added by mistake later still could not let a browser write here.
--
-- SAFE TO RUN MORE THAN ONCE. Each revoke runs only if its table exists (to_regclass), and
-- revoking a privilege that is not held is a no-op. On a database where the studio migration
-- (20260824120000) has not run, this changes nothing. The final block only reports.
--
-- ROLLBACK, if ever needed: the privileges can be granted back with GRANT statements. Nothing
-- else is affected.
--
-- APPLY: in the Supabase SQL Editor, by the owner. Never with `supabase db push` against
-- production.

do $$
declare
  t text;
begin
  foreach t in array array[
    'animation_projects', 'animation_assets', 'animation_scenes', 'animation_render_jobs',
    'animation_outputs', 'animation_project_versions', 'animation_project_comments',
    'animation_rate_limits'
  ] loop
    if to_regclass(format('public.%I', t)) is not null then
      execute format('revoke all on table public.%I from public', t);
      execute format('revoke all on table public.%I from anon', t);
      if t = 'animation_rate_limits' then
        execute format('revoke all on table public.%I from authenticated', t);
      else
        execute format(
          'revoke insert, update, delete, truncate, references, trigger on table public.%I from authenticated',
          t
        );
      end if;
    end if;
  end loop;
end $$;

-- REPORT ONLY: list what anon and authenticated still hold on these tables. Expected afterwards:
-- authenticated SELECT on the seven admin-read tables, and nothing else.
do $$
declare
  r record;
  n integer := 0;
begin
  for r in
    select table_name, grantee, string_agg(privilege_type, ', ' order by privilege_type) as privileges
      from information_schema.role_table_grants
     where table_schema = 'public'
       and table_name like 'animation\_%'
       and grantee in ('anon', 'authenticated', 'PUBLIC')
     group by table_name, grantee
     order by table_name, grantee
  loop
    n := n + 1;
    raise notice 'animation-studio lockdown: % still holds % on %', r.grantee, r.privileges, r.table_name;
  end loop;
  if n = 0 then
    raise notice 'animation-studio lockdown: anon and authenticated hold no privilege on any animation_* table.';
  end if;
end $$;
