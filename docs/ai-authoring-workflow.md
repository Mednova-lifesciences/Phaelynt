# AI Authoring Workflow

## Current status

AI drafting is not implemented and no provider is configured. The workspace's “Draft with AI” action opens an explicit not-configured message; it does not call a model or simulate a draft. No source retrieval, approved source plan, citation validator, gap service or draft comparison exists.

## Intended workflow

### Plan
Create a versioned mapping of report sections to candidate source documents and required datasets. Show missing categories and potential conflicts. An authorised human can include/exclude sources, edit mappings and approve the plan. Draft generation must be blocked until that approval exists.

### Retrieve
Retrieve only approved sources belonging to the current organisation, product and report. Preserve document ID, immutable checksum, page/heading/sheet/cell locator, exact passage/value and extraction version. Do not use open web results, unrelated tenant documents or model memory as report evidence.

### Draft
Use a server-only provider adapter. Return structured content with evidence IDs and gap/conflict flags. Validate every referenced evidence ID against the report and organisation; flag unsupported claims instead of fabricating citations. Missing values are not NIL, and the model must not perform regulatory arithmetic.

### Review and refine
Present proposed text alongside its sources and gaps. Authors can edit and accept/reject changes; preserve human-authored text and version every accepted change. Support section review, comments, decisions and comparison.

### Hand off
A future approved export should include the report version, evidence traceability, QC findings, generation history and human review records. AI must never mark its own output approved or submit a report.

These are product requirements, not implemented capabilities or a claim of NAFDAC compliance.
