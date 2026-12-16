# Supabase Deployment Runbook

## Configuration

Use a new, non-production Supabase project first. Set `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` for the application build/runtime. Set `PHAELYNT_APP_URL` to the canonical HTTPS application origin for Auth callback and invitation redirects. Configure email delivery in Supabase Auth before inviting members.

Keep `SUPABASE_SERVICE_ROLE_KEY` and bootstrap variables in a trusted server-only environment. The service-role key bypasses RLS; the application admin helper is marked `server-only` and must only be imported by server operations.

For local frontend-only work, set `PHAELYNT_LOCAL_DEMO_MODE=true` only in development. It is ignored in production and is not an authenticated user mode.

## Before applying migrations

1. Take a backup and confirm project identity using the Supabase dashboard/CLI project reference.
2. Run `supabase/preflight/storage-policies.sql` with read-only credentials.
3. Review all existing `storage.objects` policies. Permissive policies combine; this migration drops only known Phaelynt policy names and intentionally does not delete unrelated policies.
4. Check existing bucket IDs/settings and data. The migration explicitly makes Phaelynt buckets private and sets 50 MiB and MIME limits; changing an existing bucket setting does not validate or rewrite historical objects.
5. Review the SQL and run pgTAP tests in an isolated local/test database.
6. Apply only through an approved deployment/change procedure. This repo/environment implementation has not applied the migration anywhere.

## Post-application validation

- Inspect `pg_policies` for public table and Storage policies.
- Confirm direct membership table writes are unavailable to `authenticated`.
- Verify only service_role can execute bootstrap and delivery bookkeeping.
- Run the pgTAP suite and separate concurrent-administrator test with two database sessions.
- Verify private bucket settings and the expected select/insert policies.
- Complete bootstrap once using the documented runbook.
- Test invitation email delivery and callback URLs using controlled test accounts.

The current app has no product/report persistence or report/document ownership table. Storage policy checks only organization membership/path. Do not enable real source uploads until a follow-up migration validates organization, PSUR, document ownership and association.
