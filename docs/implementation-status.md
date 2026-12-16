# Implementation Status

Last verified: 2026-12-16

## Milestone 0 — Repository and build verification

**Implemented and verified.** Local Git root is this project directory, branch `main`, origin is `Mednova-lifesciences/Phaelynt.git`, and the tree was clean before edits. The project-pinned pnpm 12.3.4 was selected through Corepack. `pnpm install --frozen-lockfile` completed without changing the lockfile. `pnpm typecheck` passes. `pnpm build` passes for `/`, `/dashboard`, `/psur`, `/psur/new` and `/psur/[id]`. `next.config.mjs` no longer ignores TypeScript build errors. `package.json` is named `phaelynt` and exposes `typecheck`.

No lint or test script was added because no lint configuration or test framework exists yet. The initial checks did not verify browser behavior or database connectivity.

## Milestone 1 — Application and backend foundation

**Partially implemented; database-backed behavior remains unverified.** Added separate browser/server/service-role clients, explicit `server-only` boundaries, a resilient session-refresh proxy, `getClaims()`-based server helpers, invited-account login, auth callback/logout, membership-gated application layout, admin team/invitation screen, and development-only local demo mode. Added a first-admin bootstrap script and migration RPC, invitation lifecycle/RPCs, last-admin safeguards, append-only identity/invitation audit events, private 50 MiB Storage buckets, pgTAP tests and Storage preflight SQL.

No credentials were present; no external Supabase project was contacted and no migration/bootstrap was run. Docker is installed but its daemon is unavailable, so local PostgreSQL/pgTAP tests and SQL lint could not run. Auth callbacks, emails, RLS and Storage settings are consequently not integration-verified. Authenticated organization members are shown an explicit data-not-connected page for dashboard/PSUR routes because report persistence does not exist. The demo flag serves only mock data in development and is rejected by authenticated server guards.

## Verification run

- `corepack pnpm install --frozen-lockfile`: passed with pnpm 12.3.4; lockfile resolution was unchanged.
- `corepack pnpm typecheck`: passed.
- `corepack pnpm build`: passed; all 12 routes compiled, protected app routes are dynamic, and Next reports the root Proxy.
- `node --check scripts/bootstrap-first-organization.mjs`: passed; the script was not executed.
- Development smoke test with `PHAELYNT_LOCAL_DEMO_MODE=true`: `/dashboard`, `/psur`, `/login` and `/team` returned 200 and contained the DEMO MODE marker.
- Production smoke test with the demo flag deliberately set and no Supabase config: `/dashboard` redirected to `/service-unavailable`; `/login` returned 200 without a DEMO MODE marker.
- `supabase test db` and `supabase db lint --local`: could not connect to `127.0.0.1:54322` (`ECONNREFUSED`). Docker's local engine is unavailable. The 38 pgTAP assertions are authored and count-checked, but are **not executed**.
- `git diff --check`: passed; only Git's LF-to-CRLF notices were emitted.

Before handling real data: organization selection for users in multiple organizations, product/report persistence, per-report authorization, report/document ownership validation in Storage, and invitations’ end-to-end email testing remain outstanding.

## Product implementation

- Existing dashboard, report browser, creation wizard and report workspace remain a mock-data prototype.
- Persistent product/report/section management: not implemented.
- Document upload/extraction/OCR/worker: not implemented.
- Reconciliation and source planning: not implemented.
- Deterministic calculations: not implemented; visible formulas are mock records.
- AI provider/retrieval/citations/gaps: not implemented; UI explicitly says AI is unconfigured.
- Review decisions, versions and append-only audit ledger: not implemented; UI state and audit fixtures are local mock data.
- DOCX/PDF/QC export: not implemented.
- Exact NAFDAC template mapping: blocked; `Full PSUR_template.docx` was not found under the project or Downloads search. `lib/psur/template.ts` remains provisional.

## Next gates

1. Start Docker in an approved local development environment, run `supabase start`, `pnpm test:db`, `supabase db lint`, and fix any SQL/RLS test failures. Test the two-session last-admin scenario separately.
2. Verify callback and invitation delivery with controlled local Auth accounts and configured email service; review service-role deployment handling.
3. Configure organization selection and test protected route/action behavior with real test memberships.
4. Add organization-owned product/report/document tables and path-to-record Storage validation before enabling uploads.
5. Obtain and verify the authoritative DOCX before marking template fidelity complete.
6. Only then proceed to document processing, source planning, deterministic calculations, evidence-grounded AI, review/versioning and export.
