'use client'

import { useState } from 'react'
import { AlertCircle, AlertTriangle, Calculator, FileText, Info, Link2Off, MessageSquare, PanelRightClose, Send } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { DataStateBadge } from '@/components/shared/status-badge'
import { UserAvatar } from '@/components/shared/primitives'
import { getDocument } from '@/lib/mock-data/documents-audit'
import { getMember } from '@/lib/mock-data/people-products'
import { formatDateTime } from '@/lib/format'
import type { CalculationReference, EvidenceReference, ReviewComment, TemplateSection, ValidationIssue } from '@/lib/types'
import { cn } from '@/lib/utils'

export function EvidencePanel({
  section,
  evidence,
  calculations,
  issues,
  comments,
  onAddComment,
  onToggleResolved,
  onCollapse,
}: {
  section: TemplateSection
  evidence: EvidenceReference[]
  calculations: CalculationReference[]
  issues: ValidationIssue[]
  comments: ReviewComment[]
  onAddComment: (body: string) => void
  onToggleResolved: (id: string) => void
  onCollapse: () => void
}) {
  const [draft, setDraft] = useState('')
  const openCount = comments.filter((c) => !c.resolved).length

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div className="flex items-center justify-between border-b px-3 py-2.5">
        <p className="text-sm font-semibold text-foreground">Evidence &amp; review</p>
        <Button variant="ghost" size="icon-sm" onClick={onCollapse} aria-label="Collapse evidence panel">
          <PanelRightClose />
        </Button>
      </div>
      <Tabs defaultValue="evidence" className="flex min-h-0 flex-1 flex-col gap-0">
        <TabsList className="mx-3 mt-3 w-auto">
          <TabsTrigger value="evidence">Evidence <span className="tabular text-muted-foreground">{evidence.length + calculations.length}</span></TabsTrigger>
          <TabsTrigger value="review">Review <span className="tabular text-muted-foreground">{openCount}</span></TabsTrigger>
          <TabsTrigger value="checks">Checks <span className="tabular text-muted-foreground">{issues.length}</span></TabsTrigger>
        </TabsList>

        <TabsContent value="evidence" className="min-h-0 flex-1 overflow-y-auto px-3 py-3">
          <div className="flex flex-col gap-4">
            <PanelHeading>Linked sources</PanelHeading>
            {evidence.length === 0 ? (
              <EmptyBlock icon={Link2Off} text="No evidence linked to this section. Content here is unsupported until a source document is linked and verified." />
            ) : (
              <ul className="flex flex-col gap-2">
                {evidence.map((item) => {
                  const doc = getDocument(item.documentId)
                  return (
                    <li key={item.id} className="flex flex-col gap-2 rounded-md border px-3 py-2.5">
                      <div className="flex items-start gap-2">
                        <FileText className="mt-0.5 size-4 shrink-0 text-muted-foreground" aria-hidden />
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-sm font-medium text-foreground" title={doc?.name}>{doc?.name ?? 'Unknown document'}</p>
                          <p className="text-xs text-muted-foreground">
                            {doc?.type} · v{doc?.version} · <span className="tabular">{item.pageReference ?? 'No page reference'}</span>
                          </p>
                        </div>
                      </div>
                      <blockquote className="border-l-2 border-border pl-2 text-xs leading-relaxed text-muted-foreground">{item.excerpt}</blockquote>
                      <div className="flex items-center justify-between gap-2">
                        <DataStateBadge state={item.state} />
                        <span className="text-[11px] text-muted-foreground">Linked by {getMember(item.linkedBy)?.name.split(' ')[0]}</span>
                      </div>
                    </li>
                  )
                })}
              </ul>
            )}

            <PanelHeading>Calculations</PanelHeading>
            {calculations.length === 0 ? (
              <EmptyBlock icon={Calculator} text="No calculations recorded for this section." />
            ) : (
              <ul className="flex flex-col gap-2">
                {calculations.map((calc) => (
                  <li key={calc.id} className="flex flex-col gap-1.5 rounded-md border px-3 py-2.5">
                    <p className="text-sm font-medium text-foreground">{calc.label}</p>
                    <p className="font-mono text-[11px] leading-relaxed text-muted-foreground">{calc.formula}</p>
                    <p className="text-xs text-muted-foreground">{calc.inputs}</p>
                    <DataStateBadge state={calc.state} className="self-start" />
                  </li>
                ))}
              </ul>
            )}
          </div>
        </TabsContent>

        <TabsContent value="review" className="flex min-h-0 flex-1 flex-col">
          <div className="min-h-0 flex-1 overflow-y-auto px-3 py-3">
            {comments.length === 0 ? (
              <EmptyBlock icon={MessageSquare} text="No reviewer comments on this section." />
            ) : (
              <ul className="flex flex-col gap-2">
                {comments.map((c) => (
                  <li key={c.id} className={cn('flex flex-col gap-2 rounded-md border px-3 py-2.5', c.resolved && 'opacity-60')}>
                    <div className="flex items-center justify-between gap-2">
                      <UserAvatar userId={c.authorId} size="xs" showName />
                      <span className="tabular text-[11px] text-muted-foreground">{formatDateTime(c.createdAt)}</span>
                    </div>
                    <p className="text-sm leading-relaxed text-foreground">{c.body}</p>
                    <button type="button" onClick={() => onToggleResolved(c.id)} className="self-start text-xs font-medium text-primary hover:underline">
                      {c.resolved ? 'Reopen' : 'Mark resolved'}
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
          <form
            className="flex flex-col gap-2 border-t px-3 py-3"
            onSubmit={(e) => {
              e.preventDefault()
              if (!draft.trim()) return
              onAddComment(draft.trim())
              setDraft('')
            }}
          >
            <Textarea value={draft} onChange={(e) => setDraft(e.target.value)} rows={2} placeholder={`Comment on ${section.title}`} aria-label="New comment" />
            <Button type="submit" size="sm" className="self-end" disabled={!draft.trim()}>
              <Send data-icon="inline-start" /> Comment
            </Button>
          </form>
        </TabsContent>

        <TabsContent value="checks" className="min-h-0 flex-1 overflow-y-auto px-3 py-3">
          {issues.length === 0 ? (
            <EmptyBlock icon={Info} text="No validation issues recorded. Automated checks are not yet connected, so this does not confirm the section is complete." />
          ) : (
            <ul className="flex flex-col gap-2">
              {issues.map((issue) => {
                const Icon = issue.severity === 'error' ? AlertCircle : issue.severity === 'warning' ? AlertTriangle : Info
                return (
                  <li
                    key={issue.id}
                    className={cn(
                      'flex gap-2 rounded-md border px-3 py-2.5 text-sm leading-relaxed',
                      issue.severity === 'error' && 'border-destructive/30 bg-destructive/5 text-destructive',
                      issue.severity === 'warning' && 'border-warning/30 bg-warning-soft text-warning',
                      issue.severity === 'info' && 'text-muted-foreground',
                    )}
                  >
                    <Icon className="mt-0.5 size-4 shrink-0" aria-hidden />
                    <p><span className="sr-only">{issue.severity}: </span>{issue.message}</p>
                  </li>
                )
              })}
            </ul>
          )}
        </TabsContent>
      </Tabs>
    </div>
  )
}

function PanelHeading({ children }: { children: React.ReactNode }) {
  return <p className="text-[11px] font-semibold tracking-wide text-muted-foreground uppercase">{children}</p>
}

function EmptyBlock({ icon: Icon, text }: { icon: typeof Info; text: string }) {
  return (
    <div className="flex items-start gap-2 rounded-md border border-dashed px-3 py-3 text-xs leading-relaxed text-muted-foreground">
      <Icon className="mt-0.5 size-4 shrink-0" aria-hidden />
      <p>{text}</p>
    </div>
  )
}
