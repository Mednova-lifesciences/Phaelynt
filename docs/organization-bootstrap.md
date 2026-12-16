# First Organization Bootstrap

## Purpose

Public signup cannot create an organization or select a role. Bootstrap creates exactly one first organization and its verified first administrator. The operation has not been run.

## Preconditions

1. Review and apply the Phaelynt migration to an explicitly selected non-production Supabase project.
2. Create or invite the first Auth user through a trusted Supabase Auth administration process. Verify the intended email address.
3. Set `NEXT_PUBLIC_SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, `BOOTSTRAP_ADMIN_USER_ID`, `BOOTSTRAP_ADMIN_EMAIL`, `BOOTSTRAP_ORG_NAME`, and `BOOTSTRAP_ORG_SLUG` in a protected local environment. Never expose the service-role key to browser code or commit it.
4. Review the project and target database before execution. The script does not infer a production target and does not run during app startup/build.

## Run

With Node 24, from the project root:

```powershell
node --env-file=.env.local scripts/bootstrap-first-organization.mjs
```

The script validates inputs, looks up the Auth user by ID, requires a verified email matching the expected email, and calls the service-role-only `bootstrap_first_organization` RPC. The database function acquires an advisory transaction lock and refuses a repeat bootstrap. On success it prints only the organization UUID. It never prints credentials.

Keep the service-role environment in a private file or secret manager, remove it from the shell/process after use, and preserve the resulting organization ID in approved operational records. Do not execute this script as part of deployment automation without an explicit reviewed provisioning procedure.

## Limits

This one-time operation is platform bootstrap, not the normal organization-onboarding flow. Subsequent memberships must use administrator-created invitations and verified-email acceptance. SQL/RPC behavior has not been run against a database in this environment.
