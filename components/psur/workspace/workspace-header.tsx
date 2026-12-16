'use client'

import { useState } from 'react'
import { toast } from 'sonner'
import { Archive, Copy, Download, Eye, History, MoreHorizontal, Save } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from '@/components/ui/dropdown-menu'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Meter, UserAvatar } from '@/components/shared/primitives'
import { ReportStatusBadge } from '@/components/shared/status-badge'
import { getProduct } from '@/lib/mock-data/people-products'
import { AUDIT_EVENTS } from '@/lib/mock-data/documents-audit'
import { formatDateTime, formatInterval } from '@/lib/format'
import type { PSURReport } from '@/lib/types'

export function WorkspaceHeader({
  report,
  completion,
  readiness,
  approvedCount,
  totalSections,
  dirty,
  lastSaved,
  onSave,
}: {
  report: PSURReport
  completion: number
  readiness: number
  approvedCount: number
  totalSections: number
  dirty: boolean
  lastSaved: string
  onSave: () => void
}) {
  const product = getProduct(report.productId)
  const [dialog, setDialog] = useState<null | 'export' | 'history'>(null)
  const history = AUDIT_EVENTS.filter((e) => e.reportId === report.id).slice(0, 8)

  return (
    <header className="flex flex-col gap-4 border-b bg-card px-4 py-4 lg:px-6">
      <div className="flex flex-col gap-3 xl:flex-row xl:items-start xl:justify-between">
        <div className="flex min-w-0 flex-col gap-1.5">
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-xl font-semibold tracking-tight text-balance text-foreground">{report.title}</h1>
            <ReportStatusBadge status={report.status} />
          </div>
          <dl className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-muted-foreground">
            <div className="flex gap-1">
              <dt className="sr-only">Product</dt>
              <dd className="text-foreground">{product?.name}</dd>
            </div>
            <div className="flex gap-1">
              <dt className="sr-only">Active substance</dt>
              <dd>{product?.activeSubstance}</dd>
            </div>
            <div className="flex gap-1">
              <dt>Interval</dt>
              <dd className="tabular text-foreground">{formatInterval(report.reportingStart, report.reportingEnd)}</dd>
            </div>
            <div className="flex items-center gap-1.5">
              <dt>Author</dt>
              <dd><UserAvatar userId={report.authorId} size="xs" showName /></dd>
            </div>
          </dl>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <p className="text-xs text-muted-foreground" aria-live="polite">
            {dirty ? <span className="font-medium text-warning">Unsaved changes</span> : <>Last saved <span className="tabular">{formatDateTime(lastSaved)}</span></>}
          </p>
          <Button variant="outline" size="sm" onClick={onSave}>
            <Save data-icon="inline-start" /> Save
          </Button>
          <Button variant="outline" size="sm" onClick={() => toast('Preview is not available yet', { description: 'Document rendering service is not configured.' })}>
            <Eye data-icon="inline-start" /> Preview
          </Button>
          <Button size="sm" onClick={() => setDialog('export')}>
            <Download data-icon="inline-start" /> Export
          </Button>
          <DropdownMenu>
            <DropdownMenuTrigger render={<Button variant="outline" size="icon-sm" aria-label="More actions" />}>
              <MoreHorizontal />
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-52">
              <DropdownMenuItem onClick={() => setDialog('history')}>
                <History /> Version history
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => toast('Duplicate is not available in the prototype')}>
                <Copy /> Duplicate as new interval
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={() => toast('Archiving requires a connected backend')}>
                <Archive /> Archive report
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        <ProgressBlock
          label="Document completion"
          value={completion}
          tone="primary"
          help="Sections with content entered. Does not indicate accuracy or review."
        />
        <ProgressBlock
          label="Quality & review readiness"
          value={readiness}
          tone="teal"
          help={`${approvedCount} of ${totalSections} sections approved by a reviewer, weighted by verified evidence and open validation errors.`}
        />
      </div>

      <Dialog open={dialog === 'export'} onOpenChange={(open) => setDialog(open ? 'export' : null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Export not available</DialogTitle>
            <DialogDescription>
              Document export has not been configured. When connected, exports will be generated from approved content only and recorded in the audit trail.
            </DialogDescription>
          </DialogHeader>
          <div className="rounded-md border bg-secondary/50 px-3 py-2 text-sm text-muted-foreground">
            Current readiness: <span className="tabular font-medium text-foreground">{readiness}%</span>. A report should not be submitted until every section has been reviewed and
            approved by the responsible person.
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDialog(null)}>Close</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={dialog === 'history'} onOpenChange={(open) => setDialog(open ? 'history' : null)}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>Version history</DialogTitle>
            <DialogDescription>Recorded activity for this report. Sample entries only — version snapshots require a connected backend.</DialogDescription>
          </DialogHeader>
          {history.length ? (
            <ol className="flex max-h-80 flex-col divide-y overflow-y-auto rounded-md border">
              {history.map((event) => (
                <li key={event.id} className="flex flex-col gap-0.5 px-3 py-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-sm font-medium text-foreground">{event.action}</p>
                    <p className="tabular text-xs text-muted-foreground">{formatDateTime(event.timestamp)}</p>
                  </div>
                  <p className="text-xs text-muted-foreground">{event.entity}</p>
                </li>
              ))}
            </ol>
          ) : (
            <p className="text-sm text-muted-foreground">No recorded history for this report yet.</p>
          )}
        </DialogContent>
      </Dialog>
    </header>
  )
}

function ProgressBlock({ label, value, tone, help }: { label: string; value: number; tone: 'primary' | 'teal'; help: string }) {
  return (
    <div className="flex flex-col gap-1.5 rounded-md border px-3 py-2.5">
      <div className="flex items-baseline justify-between gap-2">
        <p className="text-xs font-medium text-foreground">{label}</p>
        <p className="tabular text-sm font-semibold text-foreground">{value}%</p>
      </div>
      <Meter value={value} tone={tone} label={label} />
      <p className="text-xs leading-relaxed text-muted-foreground">{help}</p>
    </div>
  )
}
