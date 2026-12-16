'use client'

import { useState } from 'react'
import { toast } from 'sonner'
import { CheckCircle2, ClipboardCheck, Info, Link2, MessageSquarePlus, Save, Sparkles, Table2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { SimpleSelect } from '@/components/shared/controls'
import { UserAvatar } from '@/components/shared/primitives'
import { SectionStatusBadge } from '@/components/shared/status-badge'
import { CURRENT_USER_ID, ROLE_META, getMember } from '@/lib/mock-data/people-products'
import { sectionLabel } from '@/lib/psur/template'
import { SECTION_STATUS } from '@/lib/status'
import { formatDateTime } from '@/lib/format'
import type { PSURReport, ReportSectionState, ReviewComment, SectionStatus, TemplateSection } from '@/lib/types'
import { SectionBody } from './section-bodies'

const STATUS_OPTIONS = (Object.keys(SECTION_STATUS) as SectionStatus[]).map((value) => ({ value, label: SECTION_STATUS[value].label }))

export function SectionEditor({
  section,
  state,
  report,
  evidenceCount,
  openComments,
  onContentChange,
  onStatusChange,
  onSave,
  onAddComment,
  onOpenEvidence,
}: {
  section: TemplateSection
  state: ReportSectionState
  report: PSURReport
  evidenceCount: number
  openComments: ReviewComment[]
  onContentChange: (content: string) => void
  onStatusChange: (status: SectionStatus) => void
  onSave: () => void
  onAddComment: (body: string) => void
  onOpenEvidence: () => void
}) {
  const [dialog, setDialog] = useState<null | 'comment' | 'ai'>(null)
  const [draftComment, setDraftComment] = useState('')
  const currentUser = getMember(CURRENT_USER_ID)
  const canApprove = currentUser ? ROLE_META[currentUser.role].permissions.some((p) => p.toLowerCase().includes('approve')) : false

  function submitComment() {
    if (!draftComment.trim()) return
    onAddComment(draftComment.trim())
    setDraftComment('')
    setDialog(null)
  }

  return (
    <article className="mx-auto flex w-full max-w-3xl flex-col gap-6 px-4 py-6 lg:px-8">
      <header className="flex flex-col gap-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="text-xs font-medium text-muted-foreground">{section.group === 'preliminary' ? 'Preliminary page' : `Section ${section.number}`}</p>
          <div className="flex items-center gap-2">
            <SectionStatusBadge status={state.status} />
            <SimpleSelect value={state.status} onValueChange={(v) => onStatusChange(v as SectionStatus)} options={STATUS_OPTIONS} label="Change section status" className="min-w-40" />
          </div>
        </div>
        <h2 className="text-2xl font-semibold tracking-tight text-balance text-foreground">{sectionLabel(section)}</h2>
        <div className="flex items-start gap-2 rounded-md border bg-secondary/50 px-3 py-2.5 text-sm leading-relaxed text-muted-foreground">
          <Info className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden />
          <p className="text-pretty">{section.guidance}</p>
        </div>
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted-foreground">
          {state.lastEditedBy ? (
            <span className="flex items-center gap-1.5">
              Last edited by <UserAvatar userId={state.lastEditedBy} size="xs" showName /> · <span className="tabular">{formatDateTime(state.lastEditedAt)}</span>
            </span>
          ) : (
            <span>No edits yet</span>
          )}
          <span>{evidenceCount === 0 ? 'No evidence linked' : `${evidenceCount} evidence reference${evidenceCount === 1 ? '' : 's'}`}</span>
        </div>
      </header>

      <div className="flex flex-wrap gap-2 border-y py-2.5" role="toolbar" aria-label="Section actions">
        <Button variant="outline" size="sm" onClick={onSave}><Save data-icon="inline-start" /> Save draft</Button>
        <Button variant="outline" size="sm" onClick={onOpenEvidence}><Link2 data-icon="inline-start" /> Add evidence</Button>
        <Button variant="outline" size="sm" onClick={() => toast('Table insertion is not available in the prototype')}><Table2 data-icon="inline-start" /> Add table</Button>
        <Button variant="outline" size="sm" onClick={() => setDialog('comment')}><MessageSquarePlus data-icon="inline-start" /> Add comment</Button>
        <Button
          variant="outline"
          size="sm"
          disabled={state.status === 'in-review' || state.status === 'approved' || !state.hasContent}
          onClick={() => onStatusChange('in-review')}
        >
          <ClipboardCheck data-icon="inline-start" /> Request review
        </Button>
        <Button
          variant="outline"
          size="sm"
          disabled={!canApprove || state.status !== 'in-review'}
          title={!canApprove ? 'Your role cannot approve sections' : state.status !== 'in-review' ? 'Section must be in review' : undefined}
          onClick={() => onStatusChange('approved')}
        >
          <CheckCircle2 data-icon="inline-start" /> Mark as reviewed
        </Button>
        <Button variant="ghost" size="sm" onClick={() => setDialog('ai')} className="ml-auto">
          <Sparkles data-icon="inline-start" /> Draft with AI
        </Button>
      </div>

      {openComments.length ? (
        <section aria-label="Open reviewer comments" className="flex flex-col gap-2 rounded-md border border-warning/30 bg-warning-soft px-3 py-3">
          <p className="text-xs font-semibold text-warning">
            {openComments.length} open reviewer comment{openComments.length === 1 ? '' : 's'}
          </p>
          {openComments.map((comment) => (
            <div key={comment.id} className="flex gap-2 text-sm">
              <UserAvatar userId={comment.authorId} size="xs" />
              <p className="leading-relaxed text-foreground">{comment.body}</p>
            </div>
          ))}
        </section>
      ) : null}

      <SectionBody section={section} state={state} report={report} onContentChange={onContentChange} />

      <Dialog open={dialog === 'comment'} onOpenChange={(open) => setDialog(open ? 'comment' : null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Add comment</DialogTitle>
            <DialogDescription>On {sectionLabel(section)}. Comments are kept in prototype state only.</DialogDescription>
          </DialogHeader>
          <Textarea value={draftComment} onChange={(e) => setDraftComment(e.target.value)} rows={4} aria-label="Comment" placeholder="Write a comment for the author or reviewer" />
          <DialogFooter>
            <Button variant="outline" onClick={() => setDialog(null)}>Cancel</Button>
            <Button onClick={submitComment} disabled={!draftComment.trim()}>Add comment</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={dialog === 'ai'} onOpenChange={(open) => setDialog(open ? 'ai' : null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>AI drafting is not configured</DialogTitle>
            <DialogDescription>
              No generation service is connected to this workspace, so no content has been generated. When enabled, drafts will be produced only from linked, verified evidence and
              will always require human review before approval.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDialog(null)}>Close</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </article>
  )
}
