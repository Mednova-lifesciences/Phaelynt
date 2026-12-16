# Security and Access Control

## Implemented foundation

The SQL migration enables RLS on profiles, organizations, memberships, invitations, audit events and bootstrap state. Profile updates are column-limited to `display_name`. There are no direct authenticated membership writes. Administrator-only RPCs create/revoke invitations, change roles and remove members; invitation acceptance requires the caller's verified Auth email. A transaction-locked RPC bootstraps the first organization once. Organization row locking and a delete trigger prevent ordinary operations from removing/demoting the last administrator. Audit events are immutable to application roles.

Browser, user-session and service-role clients are separate. The administrative client is `server-only`. The Next.js proxy refreshes claims but does not authorize requests; protected server layouts/actions use `getClaims()`, fetch the Auth user, and check database membership/role. Login uses invited-account email sign-in only (`shouldCreateUser: false`). The team page uses server actions and database RPCs. The invitation callback and acceptance operation do not trust a client-supplied email.

The migration has not been applied or tested against a database. No Supabase project is configured. Product/report/document persistence, per-report permissions, route data access and Storage foreign-key ownership checks do not exist. Current data remains illustrative. Do not use this app with sensitive pharmaceutical or safety records.

## Roles and initial policy scope

Roles are `administrator`, `regulatory_manager`, `author`, `reviewer`, and `viewer`. The initial policy matrix is:

| Capability | Administrator | Regulatory Manager | Author | Reviewer | Viewer |
|---|---:|---:|---:|---:|---:|
| Read organization identity | Yes | Yes | Yes | Yes | Yes |
| Read own profile | Yes | Yes | Yes | Yes | Yes |
| Edit own display name | Yes | Yes | Yes | Yes | Yes |
| List memberships/invitations | All in org | No | No | No | No |
| Create/revoke/resend invitations | Yes | No | No | No | No |
| Change roles/remove members | Yes | No | No | No | No |
| Read organization Storage objects | Yes | Yes | Yes | Yes | Yes |
| Upload Storage objects | Yes | Yes | Yes | No | No |
| Update/delete original objects | No | No | No | No | No |
| Read audit events | Yes | Yes | No | No | No |
| Bootstrap first organization | service_role only | service_role only | service_role only | service_role only | service_role only |

This matrix describes the current foundation only. It does not imply product/report permission coverage.

This is only the first identity/storage layer. Per-report permissions, reviewer approval rules, export authorization, tenant-scoped application data policies, invitation flows and protection against removing the final administrator remain to be designed and tested. UI visibility must never be treated as authorization.

## Demo and failure behavior

`PHAELYNT_LOCAL_DEMO_MODE=true` works only under `NODE_ENV=development` and displays `DEMO MODE · Not signed in`. It serves the existing mock UI and no persistence. `requireUser()` rejects demo-mode server actions. In production the flag is ignored. With no public Supabase config the UI directs users to configuration/login unless demo mode is explicitly enabled. With configured but unavailable Auth, protected operations fail closed; the proxy itself continues public request processing without authorizing the caller.

## Known limitations

Storage policies check membership and the organization path segment only. The first path segment is not proof that the referenced PSUR/document belongs to that organization. Existing unrelated permissive Storage policies can combine with Phaelynt policies; review them using `supabase/preflight/storage-policies.sql`. The migration updates existing Phaelynt bucket IDs to private/50 MiB/MIME-limited settings, so inspect existing objects and consumers before applying. No RLS, invitation, bootstrap or concurrency test has run because local Docker/PostgreSQL is unavailable.

## Operational requirements

Use a non-production Supabase project for setup. Never expose the service-role key to browser code. Use private buckets and short-lived signed URLs after server-side authorization. Validate uploads and parser inputs, enforce size limits, avoid sensitive content in logs, and test cross-organisation RLS with separate users before handling real data. Do not claim a compliance certification based on these controls.
