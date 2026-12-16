# Document Processing

## Current status

No file upload UI, private upload flow, processing worker, parser, OCR integration or extraction persistence exists. The `SourceDocument` type and records in `lib/mock-data/documents-audit.ts` are illustrative UI fixtures only. Their processing states do not represent real processed files.

## Intended lifecycle

1. Validate file extension, MIME type and configured size limit on the server.
2. Compute a checksum and store the untouched original in private organisation-scoped Storage.
3. Create source metadata and an asynchronous processing job in PostgreSQL.
4. Dispatch to a format-specific worker and record processor/version, timestamp, status and warnings.
5. Store versioned extracted passages/facts with source locators.
6. Require human verification before extracted values can become approved evidence.

PDF extraction must retain page locators and flag image-only/scanned documents when OCR is not configured. DOCX extraction must retain heading/paragraph/table context. XLSX/CSV extraction must preserve workbook sheet, cell/range, headers, row and data types. TXT extraction must retain available offsets/line locators.

The initial private Storage bucket policies are scaffolded in the first migration; they are not applied, and there is no upload client or worker. No format currently has working extraction support.

## Integrity requirements

Original documents remain immutable. Corrections to extracted values must preserve the original extraction and their own history. Reprocessing with a new extractor version creates a new extraction version rather than overwriting old results. Never show an item as processed or verified based only on upload metadata.
