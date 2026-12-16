# Architecture

## Current application

Phaelynt is a Next.js 16 App Router application using React 19, TypeScript, Tailwind CSS 4 and local shadcn-compatible UI primitives built on Base UI. The route group at `app/(app)` shares the existing dashboard shell. The dashboard, report browser, create wizard and report workspace currently read illustrative in-memory data from `lib/mock-data`; this data is not persisted and is not regulatory content.

## Backend foundation

The project includes separate `@supabase/ssr` browser and cookie-bound server clients, a `server-only` service-role client, and a Next.js 16 `proxy.ts` that attempts claim refresh when public configuration exists. The proxy never authorizes a request; server layouts/actions call `getClaims()` and validate the user and organization membership independently. Network or configuration failures in the proxy do not create an authenticated identity.

`PHAELYNT_LOCAL_DEMO_MODE=true` exposes mock UI only when `NODE_ENV=development`, with an unmistakable banner. Shared authenticated server actions reject demo mode. In production the flag is ignored. Login, callback, service-unavailable, access-denied and organization-team routes now exist. Mock-backed dashboard/report routes are not shown to an authenticated user: until report persistence exists, a user with organization membership receives an explicit data-not-connected state.

The initial SQL migration defines profiles, organizations, memberships, invitations, bootstrap state, append-only audit events, restricted RPCs and private Storage buckets. It has not been applied or run against PostgreSQL. There are no product/report persistence tables, generated database types, document processor, AI provider, calculation service or exporter. Do not interpret the migration/client code as a connected or validated backend.

## Target responsibilities

- App Router: route rendering, server components, server actions and request-scoped Supabase clients.
- Supabase PostgreSQL: authoritative organisation, product, report, evidence, review, version and audit records, protected by RLS.
- Supabase Storage: private immutable originals and private exports, addressed under an organisation-scoped path.
- Processing worker: asynchronous extraction jobs, isolated from request rendering.
- Calculation service: versioned deterministic transformations with recorded inputs and outputs.
- AI provider adapter: server-only drafting against approved, report-scoped evidence; no client-side secrets.

The target data flow is upload -> immutable object and metadata -> extraction job -> human verification and reconciliation -> approved section-source plan -> retrieval -> draft with citations/gaps -> human review -> versioned export and QC package. Only identity and storage-policy scaffolding exists today; the rest of this flow is not implemented.

## External setup

Copy variable names from `.env.example` into a local environment file only after choosing a non-production Supabase project. Apply migrations through `docs/supabase-deployment-runbook.md`. No credentials are committed and the application has not connected to a Supabase project.
