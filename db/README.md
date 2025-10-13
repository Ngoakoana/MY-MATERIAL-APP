# Database migrations

This folder contains SQL migrations for the Material Management System.

Files:
- `db/material_schema.sql` - Full schema and RLS policies (single-file reference).
- `supabase/migrations/20251013_create_initial_schema.sql` - Supabase-style migration file.
- `db/migrations/V1__create_initial_schema.sql` - Flyway-style migration (V1).

How to run

1) Supabase CLI

- Install Supabase CLI: https://supabase.com/docs/guides/cli
- Login and link your project, then run:

  supabase db push --schema public --file supabase/migrations/20251013_create_initial_schema.sql

Or copy the SQL into a new migration under `supabase/migrations` in your Supabase project and run `supabase db push`.

2) Flyway

- Install Flyway: https://flywaydb.org/
- Place `V1__create_initial_schema.sql` into your Flyway `sql` folder (or use `db/migrations`), then configure `flyway.conf` with your JDBC URL and run:

  flyway migrate

3) psql (local/Postgres)

- Ensure you have a Postgres instance running and `psql` available.
- Run:

  psql "postgresql://user:password@localhost:5432/dbname" -f db/migrations/V1__create_initial_schema.sql

Notes

- The RLS policies included are permissive and intended for development only. Tighten policies before deploying to production.
- If using Supabase, prefer `supabase db push` or Supabase's migration tooling to keep migrations consistent with the hosted database.
- The schema assumes the `pgcrypto` extension (for `gen_random_uuid()`); enable it if not present:

  CREATE EXTENSION IF NOT EXISTS pgcrypto;

