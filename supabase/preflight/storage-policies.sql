-- Run with a read-only database role before applying the Storage migration.
-- Review every row targeting storage.objects: permissive policies combine with OR semantics.
select
  schemaname,
  tablename,
  policyname,
  roles,
  cmd,
  qual as using_expression,
  with_check as with_check_expression
from pg_catalog.pg_policies
where schemaname = 'storage'
  and tablename = 'objects'
order by policyname;

-- Confirm bucket visibility and limits without returning object names or contents.
select id, name, public, file_size_limit, allowed_mime_types
from storage.buckets
where id in ('source-documents', 'report-exports', 'qc-packages')
order by id;
