'use client'

import { useMemo, useState } from 'react'
import { toast } from 'sonner'
import { ListTree, PanelRightOpen } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Sheet, SheetContent, SheetTitle } from '@/components/ui/sheet'
import { COMMENTS, EVIDENCE, CALCULATIONS, VALIDATION_ISSUES } from '@/lib/mock-data/reports'
import { CURRENT_USER_ID } from '@/lib/mock-data/people-products'
import { EDITABLE_SECTIONS, findSection } from '@/lib/psur/template'
import type { PSURReport, ReportSectionState, ReviewComment, SectionStatus } from '@/lib/types'
import { WorkspaceHeader } from './workspace-header'
import { SectionNav } from './section-nav'
import { SectionEditor } from './section-editor'
import { EvidencePanel } from './evidence-panel'

export function ReportWorkspace({ report, initialSections }: { report: PSURReport; initialSections: ReportSectionState[] }) {
  const isSampleReport = report.id === 'psur-2026-014'
  const [sections, setSections] = useState(() => Object.fromEntries(initialSections.map((s) => [s.sectionId, s])))
  const [activeId, setActiveId] = useState(isSampleReport ? 's5-2' : EDITABLE_SECTIONS[0].id)
  const [comments, setComments] = useState<ReviewComment[]>(() => COMMENTS.filter((c) => c.reportId === report.id))
  const [rightOpen, setRightOpen] = useState(true)
  const [navSheet, setNavSheet] = useState(false)
  const [evidenceSheet, setEvidenceSheet] = useState(false)
  const [dirty, setDirty] = useState(false)
  const [lastSaved, setLastSaved] = useState(report.lastModified)

  const section = findSection(activeId) ?? EDITABLE_SECTIONS[0]
  const state = sections[activeId]

  const context = useMemo(
    () => ({
      evidence: isSampleReport ? EVIDENCE.filter((e) => e.sectionId === activeId) : [],
      calculations: isSampleReport ? CALCULATIONS.filter((c) => c.sectionId === activeId) : [],
      issues: isSampleReport ? VALIDATION_ISSUES.filter((v) => v.sectionId === activeId) : [],
      comments: comments.filter((c) => c.sectionId === activeId),
    }),
    [activeId, comments, isSampleReport],
  )

  const stateList = Object.values(sections)
  const completion = Math.round((stateList.filter((s) => s.hasContent).length / stateList.length) * 100)
  const approved = stateList.filter((s) => s.status === 'approved').length
  const verifiedEvidence = isSampleReport ? EVIDENCE.filter((e) => e.state === 'verified').length : 0
  const totalEvidence = isSampleReport ? EVIDENCE.length : 0
  const openErrors = isSampleReport ? VALIDATION_ISSUES.filter((v) => v.severity === 'error').length : 0
  const readiness = Math.max(
    0,
    Math.round(((approved / stateList.length) * 0.6 + (totalEvidence ? (verifiedEvidence / totalEvidence) * 0.25 : 0) - openErrors * 0.01) * 100),
  )

  function updateSection(patch: Partial<ReportSectionState>) {
    setSections((current) => ({ ...current, [activeId]: { ...current[activeId], ...patch } }))
  }

  function changeContent(content: string) {
    updateSection({ content, hasContent: content.trim().length > 0 || state.status !== 'not-started' })
    if (state.status === 'not-started' && content.trim()) updateSection({ content, hasContent: true, status: 'draft' })
    setDirty(true)
  }

  function changeStatus(status: SectionStatus) {
    updateSection({ status, hasContent: status !== 'not-started' || state.content.trim().length > 0 })
    setDirty(true)
    toast.success(`Section marked as ${status.replace('-', ' ')}`, { description: 'Prototype state only — not saved to a server.' })
  }

  function save() {
    setDirty(false)
    setLastSaved(new Date().toISOString())
    toast('Draft kept in this browser session', { description: 'Persistence is not connected yet. Changes are lost on reload.' })
  }

  function addComment(body: string) {
    setComments((current) => [
      ...current,
      { id: `local-${Date.now()}`, reportId: report.id, sectionId: activeId, authorId: CURRENT_USER_ID, body, createdAt: new Date().toISOString(), resolved: false },
    ])
    toast.success('Comment added', { description: 'Stored in prototype state only.' })
  }

  function toggleResolved(id: string) {
    setComments((current) => current.map((c) => (c.id === id ? { ...c, resolved: !c.resolved } : c)))
  }

  const nav = (
    <SectionNav
      sections={sections}
      activeId={activeId}
      commentCounts={comments.reduce<Record<string, number>>((acc, c) => {
        if (!c.resolved) acc[c.sectionId] = (acc[c.sectionId] ?? 0) + 1
        return acc
      }, {})}
      onSelect={(id) => {
        setActiveId(id)
        setNavSheet(false)
      }}
    />
  )

  const evidencePanel = (
    <EvidencePanel
      section={section}
      {...context}
      onAddComment={addComment}
      onToggleResolved={toggleResolved}
      onCollapse={() => {
        setRightOpen(false)
        setEvidenceSheet(false)
      }}
    />
  )

  return (
    <div className="flex h-full min-h-0 flex-col">
      <WorkspaceHeader
        report={report}
        completion={completion}
        readiness={readiness}
        approvedCount={approved}
        totalSections={stateList.length}
        dirty={dirty}
        lastSaved={lastSaved}
        onSave={save}
      />

      <div className="flex items-center justify-between gap-2 border-b bg-card px-4 py-2 lg:hidden">
        <Button variant="outline" size="sm" onClick={() => setNavSheet(true)}>
          <ListTree data-icon="inline-start" /> Sections
        </Button>
        <Button variant="outline" size="sm" onClick={() => setEvidenceSheet(true)}>
          <PanelRightOpen data-icon="inline-start" /> Evidence &amp; review
        </Button>
      </div>

      <div className="flex min-h-0 flex-1">
        <aside className="hidden w-72 shrink-0 border-r bg-card lg:flex lg:flex-col" aria-label="Report sections">
          {nav}
        </aside>

        <div className="min-w-0 flex-1 overflow-y-auto">
          <SectionEditor
            key={activeId}
            section={section}
            state={state}
            report={report}
            evidenceCount={context.evidence.length}
            openComments={context.comments.filter((c) => !c.resolved)}
            onContentChange={changeContent}
            onStatusChange={changeStatus}
            onSave={save}
            onAddComment={addComment}
            onOpenEvidence={() => (window.matchMedia('(min-width: 1280px)').matches ? setRightOpen(true) : setEvidenceSheet(true))}
          />
        </div>

        {rightOpen ? (
          <aside className="hidden w-80 shrink-0 border-l bg-card xl:flex xl:flex-col" aria-label="Evidence and review">
            {evidencePanel}
          </aside>
        ) : (
          <div className="hidden border-l bg-card xl:flex">
            <button
              type="button"
              onClick={() => setRightOpen(true)}
              className="flex w-10 flex-col items-center gap-2 py-3 text-muted-foreground hover:bg-secondary hover:text-foreground"
              aria-label="Expand evidence and review panel"
            >
              <PanelRightOpen className="size-4" aria-hidden />
              <span className="text-xs [writing-mode:vertical-rl]">Evidence &amp; review</span>
            </button>
          </div>
        )}
      </div>

      <Sheet open={navSheet} onOpenChange={setNavSheet}>
        <SheetContent side="left" className="w-80 gap-0 p-0">
          <SheetTitle className="sr-only">Report sections</SheetTitle>
          {nav}
        </SheetContent>
      </Sheet>
      <Sheet open={evidenceSheet} onOpenChange={setEvidenceSheet}>
        <SheetContent side="right" className="w-full gap-0 p-0 sm:max-w-sm">
          <SheetTitle className="sr-only">Evidence and review</SheetTitle>
          {evidencePanel}
        </SheetContent>
      </Sheet>
    </div>
  )
}
