/**
 * Core Phaelynt domain types.
 * These are intentionally shaped to map cleanly onto future Supabase tables.
 */

export type ReportStatus =
  | 'not-started'
  | 'drafting'
  | 'in-review'
  | 'changes-requested'
  | 'approved'
  | 'archived'

export type SectionStatus = 'not-started' | 'draft' | 'in-review' | 'changes-requested' | 'approved'

export type ReviewStatus = 'awaiting-review' | 'in-review' | 'changes-requested' | 'approved'

export type DocumentProcessingStatus = 'uploaded' | 'processing' | 'processed' | 'requires-review' | 'failed'

/**
 * Explicit data states. A blank field is never treated as evidence that something did not occur.
 */
export type DataState =
  | 'not-provided'
  | 'pending-verification'
  | 'extracted-not-reviewed'
  | 'verified'
  | 'na-justification-required'
  | 'nil-confirmed'

export type ReportType = 'Periodic (scheduled)' | 'Ad hoc (on request)' | 'Renewal-linked'

export type Role = 'administrator' | 'regulatory-manager' | 'author' | 'reviewer' | 'viewer'

export interface TeamMember {
  id: string
  name: string
  email: string
  role: Role
  status: 'active' | 'invited' | 'deactivated'
  lastActive: string | null
  initials: string
  title: string
}

export interface Product {
  id: string
  name: string
  activeSubstance: string
  atcCode: string | null
  dosageForm: string
  strength: string
  indications: string[]
  marketingAuthorisationHolder: string
  authorisationCountries: string[]
  firstAuthorisationDate: string | null
  internationalBirthDate: string | null
  marketingAuthorisationNumber: string | null
}

export interface PSURReport {
  id: string
  title: string
  productId: string
  reportingStart: string
  reportingEnd: string
  dueDate: string
  status: ReportStatus
  reportType: ReportType
  authorId: string
  reviewerId: string | null
  lastModified: string
  createdAt: string
}

export interface EvidenceReference {
  id: string
  sectionId: string
  documentId: string
  pageReference: string | null
  excerpt: string
  state: DataState
  linkedBy: string
  linkedAt: string
}

export interface CalculationReference {
  id: string
  sectionId: string
  label: string
  formula: string
  inputs: string
  state: DataState
}

export interface ValidationIssue {
  id: string
  sectionId: string
  severity: 'error' | 'warning' | 'info'
  message: string
}

export interface ReviewComment {
  id: string
  reportId: string
  sectionId: string
  authorId: string
  body: string
  createdAt: string
  resolved: boolean
}

export interface SourceDocument {
  id: string
  name: string
  type: string
  fileType: 'pdf' | 'docx' | 'xlsx' | 'csv'
  sizeKb: number
  productId: string | null
  reportId: string | null
  uploadedAt: string
  uploadedBy: string
  status: DocumentProcessingStatus
  version: number
  pages: number | null
  linkedSectionIds: string[]
}

export interface AuditEvent {
  id: string
  timestamp: string
  userId: string
  action: string
  eventType:
    | 'report'
    | 'document'
    | 'section'
    | 'evidence'
    | 'calculation'
    | 'review'
    | 'comment'
    | 'export'
  entity: string
  reportId: string | null
  previousValue: string | null
  newValue: string | null
  details: string
}

export interface ReviewItem {
  id: string
  reportId: string
  sectionIds: string[]
  reviewerId: string
  submittedById: string
  submittedAt: string
  status: ReviewStatus
}

/** Section renderers determine which editing interface a template node uses. */
export type SectionKind =
  | 'cover'
  | 'executive-summary'
  | 'list'
  | 'narrative'
  | 'approval-status'
  | 'exposure'
  | 'tabulation'
  | 'signals'
  | 'risks'
  | 'benefit-risk'
  | 'references'
  | 'group'

export interface TemplateSection {
  id: string
  number: string | null
  title: string
  kind: SectionKind
  guidance: string
  group: 'preliminary' | 'main'
  /** Narrative topics the template asks to be covered, rendered as sub-blocks. */
  topics?: string[]
  children?: TemplateSection[]
}

export interface ReportSectionState {
  sectionId: string
  status: SectionStatus
  content: string
  hasContent: boolean
  lastEditedBy: string | null
  lastEditedAt: string | null
}
