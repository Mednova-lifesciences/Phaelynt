'use client'

import { useState } from 'react'
import { ChevronRight, MessageSquare } from 'lucide-react'
import { StatusDot } from '@/components/shared/status-badge'
import { PSUR_TEMPLATE, sectionLabel } from '@/lib/psur/template'
import { SECTION_STATUS } from '@/lib/status'
import type { ReportSectionState, SectionStatus, TemplateSection } from '@/lib/types'
import { cn } from '@/lib/utils'

function collectIds(node: TemplateSection): string[] {
  return node.children ? node.children.flatMap(collectIds) : [node.id]
}

function groupStatus(node: TemplateSection, sections: Record<string, ReportSectionState>): SectionStatus {
  const statuses = collectIds(node).map((id) => sections[id]?.status ?? 'not-started')
  if (statuses.every((s) => s === 'approved')) return 'approved'
  if (statuses.includes('changes-requested')) return 'changes-requested'
  if (statuses.includes('in-review')) return 'in-review'
  if (statuses.some((s) => s !== 'not-started')) return 'draft'
  return 'not-started'
}

export function SectionNav({
  sections,
  activeId,
  commentCounts,
  onSelect,
}: {
  sections: Record<string, ReportSectionState>
  activeId: string
  commentCounts: Record<string, number>
  onSelect: (id: string) => void
}) {
  const [filter, setFilter] = useState<SectionStatus | 'all'>('all')
  const counts = Object.values(sections).reduce<Record<string, number>>((acc, s) => {
    acc[s.status] = (acc[s.status] ?? 0) + 1
    return acc
  }, {})

  const matches = (node: TemplateSection): boolean =>
    filter === 'all' || (node.children ? node.children.some(matches) : sections[node.id]?.status === filter)

  const preliminary = PSUR_TEMPLATE.filter((n) => n.group === 'preliminary')
  const main = PSUR_TEMPLATE.filter((n) => n.group === 'main')

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div className="flex flex-col gap-2 border-b px-3 py-3">
        <p className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">Report structure</p>
        <div className="flex flex-wrap gap-1" role="group" aria-label="Filter sections by status">
          {(['all', 'not-started', 'draft', 'in-review', 'changes-requested', 'approved'] as const).map((value) => (
            <button
              key={value}
              type="button"
              aria-pressed={filter === value}
              onClick={() => setFilter(value)}
              className={cn(
                'flex items-center gap-1 rounded-sm border px-1.5 py-0.5 text-[11px] transition-colors',
                filter === value ? 'border-primary bg-primary/10 text-primary' : 'text-muted-foreground hover:text-foreground',
              )}
            >
              {value === 'all' ? 'All' : (
                <>
                  <StatusDot status={value} />
                  <span className="tabular">{counts[value] ?? 0}</span>
                  <span className="sr-only">{SECTION_STATUS[value].label}</span>
                </>
              )}
            </button>
          ))}
        </div>
      </div>
      <nav className="min-h-0 flex-1 overflow-y-auto px-2 py-2" aria-label="Report sections">
        <NavGroupLabel>Preliminary pages</NavGroupLabel>
        <NavTree nodes={preliminary.filter(matches)} depth={0} {...{ sections, activeId, commentCounts, onSelect, matches }} />
        <NavGroupLabel>Main report sections</NavGroupLabel>
        <NavTree nodes={main.filter(matches)} depth={0} {...{ sections, activeId, commentCounts, onSelect, matches }} />
      </nav>
    </div>
  )
}

function NavGroupLabel({ children }: { children: React.ReactNode }) {
  return <p className="px-2 pt-3 pb-1 text-[11px] font-medium text-muted-foreground first:pt-1">{children}</p>
}

function NavTree({
  nodes,
  depth,
  sections,
  activeId,
  commentCounts,
  onSelect,
  matches,
}: {
  nodes: TemplateSection[]
  depth: number
  sections: Record<string, ReportSectionState>
  activeId: string
  commentCounts: Record<string, number>
  onSelect: (id: string) => void
  matches: (node: TemplateSection) => boolean
}) {
  return (
    <ul className="flex flex-col">
      {nodes.map((node) =>
        node.children ? (
          <NavGroupNode key={node.id} node={node} depth={depth} {...{ sections, activeId, commentCounts, onSelect, matches }} />
        ) : (
          <li key={node.id}>
            <button
              type="button"
              onClick={() => onSelect(node.id)}
              aria-current={activeId === node.id ? 'location' : undefined}
              style={{ paddingLeft: `${0.5 + depth * 0.75}rem` }}
              className={cn(
                'flex w-full items-start gap-2 rounded-md py-1.5 pr-2 text-left text-[13px] leading-snug transition-colors',
                activeId === node.id ? 'bg-primary/10 font-medium text-primary' : 'text-foreground/80 hover:bg-secondary hover:text-foreground',
              )}
            >
              <StatusDot status={sections[node.id]?.status ?? 'not-started'} className="mt-1.5" />
              <span className="min-w-0 flex-1">{sectionLabel(node)}</span>
              {commentCounts[node.id] ? (
                <span className="mt-0.5 flex items-center gap-0.5 text-[11px] text-warning" aria-label={`${commentCounts[node.id]} open comments`}>
                  <MessageSquare className="size-3" aria-hidden />
                  <span className="tabular">{commentCounts[node.id]}</span>
                </span>
              ) : null}
            </button>
          </li>
        ),
      )}
    </ul>
  )
}

function NavGroupNode({
  node,
  depth,
  ...rest
}: {
  node: TemplateSection
  depth: number
  sections: Record<string, ReportSectionState>
  activeId: string
  commentCounts: Record<string, number>
  onSelect: (id: string) => void
  matches: (node: TemplateSection) => boolean
}) {
  const containsActive = collectIds(node).includes(rest.activeId)
  const [open, setOpen] = useState(true)
  const expanded = open || containsActive
  return (
    <li>
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={expanded}
        style={{ paddingLeft: `${0.25 + depth * 0.75}rem` }}
        className="flex w-full items-start gap-1.5 rounded-md py-1.5 pr-2 text-left text-[13px] leading-snug font-medium text-foreground hover:bg-secondary"
      >
        <ChevronRight className={cn('mt-0.5 size-3.5 shrink-0 text-muted-foreground transition-transform', expanded && 'rotate-90')} aria-hidden />
        <StatusDot status={groupStatus(node, rest.sections)} className="mt-1.5" />
        <span className="min-w-0 flex-1">{sectionLabel(node)}</span>
      </button>
      {expanded ? <NavTree nodes={node.children!.filter(rest.matches)} depth={depth + 1} {...rest} /> : null}
    </li>
  )
}
