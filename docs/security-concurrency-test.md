# Last-Administrator Concurrency Test

The pgTAP suite verifies sequential demotion/removal cannot remove the last administrator. The migration also locks the organization row before membership changes and rechecks the caller's admin role after acquiring the lock. A single-transaction pgTAP test cannot establish two-session race behavior.

Run this test only against a disposable local Supabase database with two Authenticated administrator sessions for the same test organization:

1. Arrange two administrator memberships, A and B, and commit fixtures.
2. In session 1, begin a transaction and invoke `change_organization_member_role(org, B, 'viewer')`; pause before commit while retaining the transaction.
3. In session 2, invoke `change_organization_member_role(org, A, 'viewer')` and verify it blocks on the organization row.
4. Commit session 1. Verify session 2 rechecks current membership and fails because B is no longer an administrator.
5. Confirm exactly one administrator remains.
6. Repeat with `remove_organization_member` and with reversed session ordering.

Do not run this against a production organization. This two-session test has not been executed because Docker is unavailable in the current environment.
