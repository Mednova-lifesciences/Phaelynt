import { EDITABLE_SECTIONS } from '@/lib/psur/template'
import type {
  CalculationReference,
  EvidenceReference,
  PSURReport,
  ReportSectionState,
  ReviewComment,
  ReviewItem,
  SectionStatus,
  ValidationIssue,
} from '@/lib/types'

/** Illustrative sample workspace data. Not real regulatory submissions. */

export const REPORTS: PSURReport[] = [
  { id: 'psur-2026-014', title: 'Avelorin PSUR — Interval 9', productId: 'p1', reportingStart: '2026-01-01', reportingEnd: '2026-06-30', dueDate: '2027-01-08', status: 'drafting', reportType: 'Periodic (scheduled)', authorId: 'u2', reviewerId: 'u3', lastModified: '2026-12-16T08:31:00Z', createdAt: '2026-10-02T09:00:00Z' },
  { id: 'psur-2026-013', title: 'Corvexan PSUR — Interval 4', productId: 'p2', reportingStart: '2026-01-01', reportingEnd: '2026-06-30', dueDate: '2026-12-29', status: 'in-review', reportType: 'Periodic (scheduled)', authorId: 'u4', reviewerId: 'u1', lastModified: '2026-12-15T15:10:00Z', createdAt: '2026-09-18T09:00:00Z' },
  { id: 'psur-2026-012', title: 'Tilvaren PSUR — Interval 12', productId: 'p4', reportingStart: '2025-10-05', reportingEnd: '2026-10-04', dueDate: '2027-01-02', status: 'changes-requested', reportType: 'Periodic (scheduled)', authorId: 'u2', reviewerId: 'u5', lastModified: '2026-12-14T11:45:00Z', createdAt: '2026-10-20T09:00:00Z' },
  { id: 'psur-2026-011', title: 'Myrexol PSUR — Interval 6', productId: 'p5', reportingStart: '2026-02-11', reportingEnd: '2026-08-10', dueDate: '2027-02-08', status: 'not-started', reportType: 'Periodic (scheduled)', authorId: 'u4', reviewerId: 'u3', lastModified: '2026-12-10T10:00:00Z', createdAt: '2026-12-10T10:00:00Z' },
  { id: 'psur-2026-010', title: 'Nephradil PSUR — Ad hoc request', productId: 'p3', reportingStart: '2026-01-20', reportingEnd: '2026-07-19', dueDate: '2026-12-22', status: 'in-review', reportType: 'Ad hoc (on request)', authorId: 'u2', reviewerId: 'u1', lastModified: '2026-12-13T09:20:00Z', createdAt: '2026-09-01T09:00:00Z' },
  { id: 'psur-2026-007', title: 'Corvexan PSUR — Interval 3', productId: 'p2', reportingStart: '2025-07-01', reportingEnd: '2025-12-31', dueDate: '2026-03-01', status: 'approved', reportType: 'Periodic (scheduled)', authorId: 'u4', reviewerId: 'u3', lastModified: '2026-02-24T14:00:00Z', createdAt: '2026-01-10T09:00:00Z' },
  { id: 'psur-2026-004', title: 'Avelorin PSUR — Interval 8', productId: 'p1', reportingStart: '2025-07-01', reportingEnd: '2025-12-31', dueDate: '2026-03-01', status: 'approved', reportType: 'Periodic (scheduled)', authorId: 'u2', reviewerId: 'u3', lastModified: '2026-02-20T12:00:00Z', createdAt: '2026-01-06T09:00:00Z' },
  { id: 'psur-2025-019', title: 'Tilvaren PSUR — Interval 11', productId: 'p4', reportingStart: '2024-10-05', reportingEnd: '2025-10-04', dueDate: '2026-01-02', status: 'archived', reportType: 'Periodic (scheduled)', authorId: 'u9', reviewerId: 'u5', lastModified: '2026-01-05T09:00:00Z', createdAt: '2025-10-15T09:00:00Z' },
  { id: 'psur-2026-015', title: 'Myrexol PSUR — Renewal', productId: 'p5', reportingStart: '2025-02-11', reportingEnd: '2026-02-10', dueDate: '2027-03-15', status: 'drafting', reportType: 'Renewal-linked', authorId: 'u4', reviewerId: 'u5', lastModified: '2026-12-11T16:40:00Z', createdAt: '2026-11-25T09:00:00Z' },
]

export function getReport(id: string) {
  return REPORTS.find((report) => report.id === id) ?? null
}

/** Hand-authored section states for the primary demo report. */
const DEMO_SECTION_STATUS: Record<string, SectionStatus> = {
  cover: 'in-review',
  'executive-summary': 'draft',
  toc: 'draft',
  'list-abbreviations': 'draft',
  s1: 'approved',
  s2: 'in-review',
  s3: 'changes-requested',
  s4: 'draft',
  's5-1': 'draft',
  's5-2': 'draft',
  's6-1': 'approved',
  's6-2': 'draft',
  s7: 'draft',
  s11: 'draft',
  s15: 'draft',
  's16-1': 'draft',
  s20: 'draft',
}

const DEMO_CONTENT: Record<string, string> = {
  s1: 'This Periodic Safety Update Report (PSUR) presents safety data for Avelorin 500 mg film-coated tablets received by the marketing authorisation holder during the reporting interval 01 January 2026 to 30 June 2026.\n\nThe report follows the structure of the NAFDAC PSUR template. It is the ninth PSUR for this product. [Sample text for interface demonstration only.]',
  s3: 'Draft pending confirmation from the Global Safety team on whether any safety-related actions were taken during the interval. [Sample text — not a confirmed statement.]',
  s4: 'Reference Safety Information version under confirmation. Changes during the interval to be listed once the current RSI document is linked and reviewed. [Sample text.]',
  's6-1': 'Adverse event terms in the summary tabulations are coded using the version of MedDRA specified in the linked coding conventions document. [Sample text — version number pending verification.]',
  s7: '',
  s11: 'Literature search strategy and results to be summarised once the literature search report is uploaded and processed. [Sample placeholder.]',
}

/** Deterministically derive section states for sample reports without hand-authored data. */
function deriveStatuses(report: PSURReport): Record<string, SectionStatus> {
  if (report.id === 'psur-2026-014') return DEMO_SECTION_STATUS
  const total = EDITABLE_SECTIONS.length
  const profile: Record<PSURReport['status'], { populated: number; approved: number; review: number; changes: number }> = {
    'not-started': { populated: 0, approved: 0, review: 0, changes: 0 },
    drafting: { populated: 0.35, approved: 0.05, review: 0.05, changes: 0 },
    'in-review': { populated: 0.92, approved: 0.4, review: 0.45, changes: 0.02 },
    'changes-requested': { populated: 0.85, approved: 0.3, review: 0.2, changes: 0.15 },
    approved: { populated: 1, approved: 1, review: 0, changes: 0 },
    archived: { populated: 1, approved: 1, review: 0, changes: 0 },
  }
  const p = profile[report.status]
  const statuses: Record<string, SectionStatus> = {}
  EDITABLE_SECTIONS.forEach((section, index) => {
    const ratio = (index + 1) / total
    let status: SectionStatus = 'not-started'
    if (ratio <= p.approved) status = 'approved'
    else if (ratio <= p.approved + p.review) status = 'in-review'
    else if (ratio <= p.approved + p.review + p.changes) status = 'changes-requested'
    else if (ratio <= p.populated) status = 'draft'
    statuses[section.id] = status
  })
  return statuses
}

export function getSectionStates(report: PSURReport): ReportSectionState[] {
  const statuses = deriveStatuses(report)
  return EDITABLE_SECTIONS.map((section) => {
    const status = statuses[section.id] ?? 'not-started'
    return {
      sectionId: section.id,
      status,
      content: report.id === 'psur-2026-014' ? (DEMO_CONTENT[section.id] ?? '') : '',
      hasContent: status !== 'not-started',
      lastEditedBy: status === 'not-started' ? null : report.authorId,
      lastEditedAt: status === 'not-started' ? null : report.lastModified,
    }
  })
}

/** Share of editable sections with content present. Says nothing about evidence or review. */
export function getDocumentCompletion(report: PSURReport) {
  const states = getSectionStates(report)
  return Math.round((states.filter((state) => state.hasContent).length / states.length) * 100)
}

export const EVIDENCE: EvidenceReference[] = [
  { id: 'ev1', sectionId: 'cover', documentId: 'doc-01', pageReference: 'p. 1', excerpt: 'Marketing authorisation holder, product name and strength as listed on the authorisation certificate.', state: 'verified', linkedBy: 'u2', linkedAt: '2026-11-04T10:00:00Z' },
  { id: 'ev2', sectionId: 'cover', documentId: 'doc-02', pageReference: 'p. 3', excerpt: 'QPPV name and contact details from the pharmacovigilance system master file summary.', state: 'pending-verification', linkedBy: 'u2', linkedAt: '2026-11-04T10:05:00Z' },
  { id: 'ev3', sectionId: 's1', documentId: 'doc-01', pageReference: 'p. 1–2', excerpt: 'Authorisation details and product description.', state: 'verified', linkedBy: 'u2', linkedAt: '2026-11-06T09:12:00Z' },
  { id: 'ev4', sectionId: 's2', documentId: 'doc-03', pageReference: 'Sheet "Status"', excerpt: 'Country-level authorisation status table.', state: 'extracted-not-reviewed', linkedBy: 'u2', linkedAt: '2026-11-10T14:00:00Z' },
  { id: 'ev5', sectionId: 's5-2', documentId: 'doc-04', pageReference: 'Sheet "Units sold", rows 2–14', excerpt: 'Interval units distributed by country, used as input for the exposure estimate.', state: 'extracted-not-reviewed', linkedBy: 'u2', linkedAt: '2026-12-02T11:20:00Z' },
  { id: 'ev6', sectionId: 's6-2', documentId: 'doc-05', pageReference: 'pp. 4–9', excerpt: 'Line listing of serious adverse events from clinical trial database export.', state: 'pending-verification', linkedBy: 'u2', linkedAt: '2026-12-05T15:45:00Z' },
  { id: 'ev7', sectionId: 's6-1', documentId: 'doc-06', pageReference: 'p. 2', excerpt: 'Coding conventions document specifying dictionary version.', state: 'verified', linkedBy: 'u2', linkedAt: '2026-11-20T09:30:00Z' },
]

export const CALCULATIONS: CalculationReference[] = [
  { id: 'calc1', sectionId: 's5-2', label: 'Interval patient exposure (patient-years)', formula: '(units distributed × tablets per unit) ÷ (defined daily dose × 365)', inputs: 'doc-04 · Sheet "Units sold" · DDD assumption pending confirmation', state: 'pending-verification' },
  { id: 'calc2', sectionId: 's6-2', label: 'Serious adverse event totals by System Organ Class', formula: 'Count of unique cases per SOC per treatment arm', inputs: 'doc-05 · Line listing', state: 'not-provided' },
]

export const VALIDATION_ISSUES: ValidationIssue[] = [
  { id: 'val1', sectionId: 'cover', severity: 'warning', message: 'Signature and date not applied. Must be applied by the responsible person before submission.' },
  { id: 'val2', sectionId: 'executive-summary', severity: 'warning', message: 'Safety signals summary uses a template placeholder. Confirm data state before review.' },
  { id: 'val3', sectionId: 's3', severity: 'error', message: 'Statement on safety actions has no linked evidence.' },
  { id: 'val4', sectionId: 's5-2', severity: 'warning', message: 'Exposure calculation inputs not yet verified by a reviewer.' },
  { id: 'val5', sectionId: 's6-2', severity: 'error', message: 'Tabulation totals have no calculation provenance recorded.' },
  { id: 'val6', sectionId: 's15', severity: 'info', message: 'Confirm whether any signals were closed during the interval.' },
]

export const COMMENTS: ReviewComment[] = [
  { id: 'c1', reportId: 'psur-2026-014', sectionId: 's3', authorId: 'u3', body: 'Please confirm with Global Safety whether any label-related actions were taken. A blank answer here is not sufficient — we need a documented confirmation.', createdAt: '2026-12-14T10:20:00Z', resolved: false },
  { id: 'c2', reportId: 'psur-2026-014', sectionId: 's2', authorId: 'u3', body: 'Ghana approval date in the status table differs from the certificate. Please check the source.', createdAt: '2026-12-15T09:02:00Z', resolved: false },
  { id: 'c3', reportId: 'psur-2026-014', sectionId: 'cover', authorId: 'u5', body: 'Deputy QPPV contact details need updating to the current office address.', createdAt: '2026-12-15T11:40:00Z', resolved: false },
  { id: 'c4', reportId: 'psur-2026-014', sectionId: 's1', authorId: 'u3', body: 'Introduction reviewed against the authorisation documents. No further comments.', createdAt: '2026-12-10T16:00:00Z', resolved: true },
  { id: 'c5', reportId: 'psur-2026-013', sectionId: 's15', authorId: 'u1', body: 'Signal overview table needs the date each signal was identified.', createdAt: '2026-12-15T14:00:00Z', resolved: false },
  { id: 'c6', reportId: 'psur-2026-012', sectionId: 's16-4-1', authorId: 'u5', body: 'Risk characterisation should reference the cumulative evaluation, not only interval data.', createdAt: '2026-12-13T12:15:00Z', resolved: false },
  { id: 'c7', reportId: 'psur-2026-012', sectionId: 's18', authorId: 'u5', body: 'Benefit-risk conclusion should be revisited once Section 16 changes are addressed.', createdAt: '2026-12-13T12:20:00Z', resolved: false },
  { id: 'c8', reportId: 'psur-2026-010', sectionId: 's5-2', authorId: 'u1', body: 'State the estimation method for patient exposure explicitly.', createdAt: '2026-12-12T09:00:00Z', resolved: false },
]

export const REVIEW_ITEMS: ReviewItem[] = [
  { id: 'rv1', reportId: 'psur-2026-013', sectionIds: ['s15', 's16-1', 's16-2-1', 's18'], reviewerId: 'u1', submittedById: 'u4', submittedAt: '2026-12-15T15:10:00Z', status: 'awaiting-review' },
  { id: 'rv2', reportId: 'psur-2026-010', sectionIds: ['s5-2', 's6-3'], reviewerId: 'u1', submittedById: 'u2', submittedAt: '2026-12-12T08:30:00Z', status: 'in-review' },
  { id: 'rv3', reportId: 'psur-2026-014', sectionIds: ['cover', 's2'], reviewerId: 'u3', submittedById: 'u2', submittedAt: '2026-12-14T09:00:00Z', status: 'in-review' },
  { id: 'rv4', reportId: 'psur-2026-012', sectionIds: ['s16-4-1', 's18'], reviewerId: 'u5', submittedById: 'u2', submittedAt: '2026-12-11T13:00:00Z', status: 'changes-requested' },
  { id: 'rv5', reportId: 'psur-2026-007', sectionIds: ['s19'], reviewerId: 'u3', submittedById: 'u4', submittedAt: '2026-02-20T10:00:00Z', status: 'approved' },
]
