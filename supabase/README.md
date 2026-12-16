# Stage 19 Supabase migration scaffold

These migrations are local preparation only. They have **not** been applied to a Supabase project and have not been run against PostgreSQL. The app continues using its existing MockAPI/local-member implementation.

## Prepared database contract

- Normalized products, variants, campaigns, orders, adjustments, arrival records, pickups, and payments.
- Foreign keys and `RESTRICT` deletion rules preserve referenced transaction history.
- RLS is enabled on every application table. Member reads are scoped to active profiles; order writes and checkout tables are RPC-only.
- `place_order` locks the campaign variant while checking capacity; `adjust_order`, `record_arrival`, `open_pickup`, and `complete_pickup` validate and write within database transactions.
- Invitations persist only a SHA-256 token hash, expire, lock during redemption, and create only a member role. Admin role assignment requires trusted operator access.

## Remote setup still required

1. Create or select the Supabase project and keep its database password, anon key, and any service key out of the repository. Never expose a service-role key in a `VITE_` variable.
2. Configure LINE Login credentials in LINE Developers and add LINE as a Supabase custom OAuth provider (`custom:line`). Supabase documents custom OAuth2/OIDC providers and uses `signInWithOAuth` for them: <https://supabase.com/docs/guides/auth/custom-oauth-providers>.
3. Sign in the operator once, then provision the first admin profile directly through trusted Dashboard/SQL Editor access. The browser must never be allowed to assign its own admin role.
4. Review and test the migrations on a disposable/local database. The included pgTAP contract is at `tests/database/rls_contract.test.sql`.
5. Export MockAPI data, map its string IDs to UUIDs, review the transformed data, and import into a non-production project first. No existing MockAPI data has been read, changed, or copied by these files.
6. Choose a production hosting target. GitHub Pages is excluded from Stage 18 and is not configured here.

Do not apply these migrations to a live project until they have been reviewed and tested against the selected Supabase project. The Supabase CLI requires a linked project for remote migrations; use its dry-run first and inspect the target before applying: <https://supabase.com/docs/reference/cli/supabase-db-push>.

## Backup and restore

Backups are project-plan and configuration dependent. Supabase documents Dashboard backups and logical exports via `supabase db dump`; restore procedures require a real database connection and a separate verification run: <https://supabase.com/docs/guides/platform/backups> and <https://supabase.com/docs/guides/platform/migrating-within-supabase/backup-restore>.

No backup, restore, project migration, LINE OAuth login, or production deployment has been executed from this repository.
