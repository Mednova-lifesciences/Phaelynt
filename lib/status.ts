import type { DataState, DocumentProcessingStatus, ReportStatus, ReviewStatus, SectionStatus } from '@/lib/types'

export type Tone = 'neutral' | 'info' | 'teal' | 'warning' | 'danger' | 'success' | 'muted'

export const REPORT_STATUS: Record<ReportStatus, { label: string; tone: Tone }> = {
  'not-started': { label: 'Not Started', tone: 'neutral' },
  drafting: { label: 'Drafting', tone: 'info' },
  'in-review': { label: 'In Review', tone: 'teal' },
  'changes-requested': { label: 'Changes Requested', tone: 'warning' },
  approved: { label: 'Approved', tone: 'success' },
  archived: { label: 'Archived', tone: 'muted' },
}

export const SECTION_STATUS: Record<SectionStatus, { label: string; tone: Tone }> = {
  'not-started': { label: 'Not Started', tone: 'neutral' },
  draft: { label: 'Draft', tone: 'info' },
  'in-review': { label: 'In Review', tone: 'teal' },
  'changes-requested': { label: 'Changes Requested', tone: 'warning' },
  approved: { label: 'Approved', tone: 'success' },
}

export const REVIEW_STATUS: Record<ReviewStatus, { label: string; tone: Tone }> = {
  'awaiting-review': { label: 'Awaiting Review', tone: 'neutral' },
  'in-review': { label: 'In Review', tone: 'teal' },
  'changes-requested': { label: 'Changes Requested', tone: 'warning' },
  approved: { label: 'Approved', tone: 'success' },
}

export const DOCUMENT_STATUS: Record<DocumentProcessingStatus, { label: string; tone: Tone }> = {
  uploaded: { label: 'Uploaded', tone: 'neutral' },
  processing: { label: 'Processing', tone: 'info' },
  processed: { label: 'Processed', tone: 'success' },
  'requires-review': { label: 'Requires Review', tone: 'warning' },
  failed: { label: 'Failed', tone: 'danger' },
}

export const DATA_STATE: Record<DataState, { label: string; tone: Tone; description: string }> = {
  'not-provided': { label: 'Not Provided', tone: 'neutral', description: 'No information has been entered or linked.' },
  'pending-verification': { label: 'Pending Verification', tone: 'warning', description: 'Entered, but not yet checked against a source.' },
  'extracted-not-reviewed': { label: 'Extracted — Not Reviewed', tone: 'info', description: 'Taken from a source document; a person has not reviewed it.' },
  verified: { label: 'Verified', tone: 'success', description: 'Checked against a linked source by a reviewer.' },
  'na-justification-required': { label: 'Not Applicable — Justification Required', tone: 'warning', description: 'Marked not applicable; a written justification is required.' },
  'nil-confirmed': { label: 'NIL — Confirmed', tone: 'teal', description: 'Absence of information has been explicitly confirmed with evidence.' },
}

export const TONE_CLASSES: Record<Tone, { badge: string; dot: string }> = {
  neutral: { badge: 'bg-secondary text-muted-foreground border-border', dot: 'bg-muted-foreground/50' },
  muted: { badge: 'bg-muted text-muted-foreground border-transparent', dot: 'bg-muted-foreground/30' },
  info: { badge: 'bg-primary/5 text-primary border-primary/15', dot: 'bg-primary' },
  teal: { badge: 'bg-teal-soft text-teal border-teal/20', dot: 'bg-teal' },
  warning: { badge: 'bg-warning-soft text-warning border-warning/20', dot: 'bg-warning' },
  danger: { badge: 'bg-destructive-soft text-destructive border-destructive/20', dot: 'bg-destructive' },
  success: { badge: 'bg-success-soft text-success border-success/20', dot: 'bg-success' },
}
