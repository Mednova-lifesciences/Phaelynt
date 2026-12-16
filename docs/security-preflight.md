# Security Preflight

Run this query against the intended project with read-only database credentials before applying Phaelynt Storage policies:

```sql
\i supabase/preflight/storage-policies.sql
```

Review every policy row for `storage.objects`, not only policies named by Phaelynt. Supabase combines permissive policies with OR semantics; an unrelated broad SELECT or INSERT policy can make tenant checks ineffective. This migration removes only the four known Phaelynt policy names and does not remove policies owned by another application.

Confirm the named Phaelynt buckets are private and have the expected file size/MIME settings. An existing bucket is explicitly updated to `public = false`, 50 MiB and the supported list in the migration. Review existing objects and application consumers before changing a previously shared bucket.

This preflight and the migration have not been run against a database. The current policies verify only the organization UUID in the first object path component and membership role. They do not prove that the remaining PSUR/document path components exist or belong to that organization. Keep uploads disabled until relational ownership checks are added.
