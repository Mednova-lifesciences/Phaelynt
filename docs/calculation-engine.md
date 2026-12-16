# Calculation Engine

## Current status

There is no calculation execution service. The UI shows illustrative formula/input records from `lib/mock-data/reports.ts`; no arithmetic is run and no outputs are persisted. The editable table's local row totals are presentation behavior only and are not a validated regulatory calculation. No calculation tests exist.

## Intended design

Keep controlled, deterministic calculation definitions in a separately testable service. Each run should persist the implementation/version, report section, source dataset IDs, selected inputs, inclusion/exclusion rules, population, treatment group, reporting interval, denominator, units, output, execution status and warnings. Inputs must remain traceable to approved source locations.

Validate product, population, indication, treatment arm, interval, cumulative-versus-interval basis, denominator and unit before execution. Reject or visibly flag incompatible or incomplete inputs. Never let an LLM execute final arithmetic or produce unsupported denominators. A worker may be introduced for larger tabulations, but arbitrary model-generated code must not execute.

Implement calculations only after the actual source-data model and applicable methodology are established. Test each supported function with small, clearly identified test fixtures and independently checked expected values.
