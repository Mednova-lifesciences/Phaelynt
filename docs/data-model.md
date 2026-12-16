# Data Model

## Implemented database schema

The initial migration `supabase/migrations/202612160001_identity_and_private_storage.sql` defines:

- `profiles`: one profile per Supabase Auth user.
- `organizations`: organization ownership boundary with a unique slug.
- `organization_memberships`: unique user/organization membership with administrator, regulatory_manager, author, reviewer or viewer role.
- `organization_invitations`: email-bound invite, invited role, lifecycle, expiry and delivery-attempt metadata.
- `audit_events`: organization-scoped append-only records for bootstrap, invitations and membership changes.
- `platform_bootstrap_state`: a locked singleton enforcing one first-organization bootstrap.
- `is_org_member` and `has_org_role`: security-definer policy helpers with a fixed empty search path.
- Private Storage buckets for source documents, report exports and QC packages.

RLS is enabled on all public tables. Profile updates are column-limited to `display_name`; `updated_at` is trigger-managed. Organizations are member-readable but have no authenticated write grant. Authenticated clients have no direct membership/invitation writes; narrowly scoped RPCs enforce administrator role, verified email and last-administrator rules. Audit rows have no client write grant and use a mutation-rejecting trigger. Bootstrap is service_role-only.

Membership and invitation roles use `regulatory_manager` (underscore), distinct from the old UI mock role string. Storage objects must use the organization UUID as their first path segment. Bucket limits are 50 MiB and MIME allowlists are configured. Source and export originals have no client update/delete policies. Storage path checks do **not** validate PSUR/document foreign-key ownership because those tables do not exist.

## Not yet persisted

The TypeScript contracts in `lib/types/index.ts` and fixtures in `lib/mock-data/` are application code, not database tables or production records. Products, authorisations, PSUR reports, sections, source documents, extracted passages/facts, evidence, calculations, review comments/decisions and report versions do not yet have migrations or persistence. The current mock records must not be used as customer data.

## Next schema boundary

The next migration should introduce organization-owned product and report entities, with report sections keyed to a versioned template definition. Then add source-document metadata and processing/extraction records, evidence references, calculation runs, review records and report versions. Each organization-owned table needs an `organization_id`, foreign keys, useful uniqueness/index constraints, and RLS that checks membership and role. Cross-organization reads must fail at the database layer. The membership migration is a foundation, not proof of product/report tenant isolation.

Before adding the report tables, compare the provisional outline in `lib/psur/template.ts` to `templates/Full PSUR_template.docx`. That DOCX was not found in the repository or Downloads search, so exact template fidelity remains unverified.
