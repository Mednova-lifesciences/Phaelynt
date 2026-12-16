import { cn } from '@/lib/utils'
import {
  DATA_STATE,
  DOCUMENT_STATUS,
  REPORT_STATUS,
  REVIEW_STATUS,
  SECTION_STATUS,
  TONE_CLASSES,
  type Tone,
} from '@/lib/status'
import type { DataState, DocumentProcessingStatus, ReportStatus, ReviewStatus, SectionStatus } from '@/lib/types'

interface ToneBadgeProps {
  tone: Tone
  label: string
  className?: string
  title?: string
}

export function ToneBadge({ tone, label, className, title }: ToneBadgeProps) {
  return (
    <span
      title={title}
      className={cn(
        'inline-flex h-5.5 shrink-0 items-center gap-1.5 rounded-md border px-2 text-xs font-medium whitespace-nowrap',
        TONE_CLASSES[tone].badge,
        className,
      )}
    >
      <span aria-hidden className={cn('size-1.5 rounded-full', TONE_CLASSES[tone].dot)} />
      {label}
    </span>
  )
}

export function ReportStatusBadge({ status, className }: { status: ReportStatus; className?: string }) {
  return <ToneBadge {...REPORT_STATUS[status]} className={className} />
}

export function SectionStatusBadge({ status, className }: { status: SectionStatus; className?: string }) {
  return <ToneBadge {...SECTION_STATUS[status]} className={className} />
}

export function ReviewStatusBadge({ status, className }: { status: ReviewStatus; className?: string }) {
  return <ToneBadge {...REVIEW_STATUS[status]} className={className} />
}

export function DocumentStatusBadge({ status, className }: { status: DocumentProcessingStatus; className?: string }) {
  return <ToneBadge {...DOCUMENT_STATUS[status]} className={className} />
}

/** Data-integrity state chip. Uses a dashed border so it reads differently from workflow status. */
export function DataStateBadge({ state, className }: { state: DataState; className?: string }) {
  const meta = DATA_STATE[state]
  return (
    <span
      title={meta.description}
      className={cn(
        'inline-flex h-5.5 shrink-0 items-center gap-1 rounded-md border border-dashed px-1.5 font-mono text-[11px] font-medium tracking-tight whitespace-nowrap',
        TONE_CLASSES[meta.tone].badge,
        className,
      )}
    >
      {meta.label}
    </span>
  )
}

/** Small marker used in dense navigation lists. */
export function StatusDot({ status, className }: { status: SectionStatus; className?: string }) {
  const meta = SECTION_STATUS[status]
  return (
    <span
      role="img"
      aria-label={meta.label}
      className={cn(
        'inline-block size-2 shrink-0 rounded-full',
        status === 'not-started' ? 'border border-muted-foreground/40 bg-transparent' : TONE_CLASSES[meta.tone].dot,
        className,
      )}
    />
  )
}
