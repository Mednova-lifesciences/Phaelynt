'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useMemo, useState } from 'react'
import { FileStack, LayoutList, Rows3, X } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { SearchField, SimpleSelect } from '@/components/shared/controls'
import { EmptyState, UserAvatar } from '@/components/shared/primitives'
import { ProgressCell } from '@/components/shared/progress-cell'
import { ReportStatusBadge } from '@/components/shared/status-badge'
import { REPORTS } from '@/lib/mock-data/reports'
import { TEAM } from '@/lib/mock-data/people-products'
import { getReportRow } from '@/lib/mock-data/selectors'
import { REPORT_STATUS } from '@/lib/status'
import { daysUntil, formatDate, formatInterval } from '@/lib/format'
import { cn } from '@/lib/utils'

const STATUS_OPTIONS = [{ value: 'all', label: 'All statuses' }, ...Object.entries(REPORT_STATUS).map(([value, meta]) => ({ value, label: meta.label }))]
const YEARS = Array.from(new Set(REPORTS.map((r) => r.reportingStart.slice(0, 4)))).sort().reverse()
const PERIOD_OPTIONS = [{ value: 'all', label: 'All periods' }, ...YEARS.map((year) => ({ value: year, label: `Interval starting ${year}` }))]
const AUTHOR_OPTIONS = [
  { value: 'all', label: 'All assignees' },
  ...TEAM.filter((m) => REPORTS.some((r) => r.authorId === m.id)).map((m) => ({ value: m.id, label: m.name })),
]

export function ReportsBrowser() {
  const router = useRouter()
  const [query, setQuery] = useState('')
  const [status, setStatus] = useState('all')
  const [period, setPeriod] = useState('all')
  const [author, setAuthor] = useState('all')
  const [view, setView] = useState<'table' | 'list'>('table')

  const rows = useMemo(() => {
    const q = query.trim().toLowerCase()
    return REPORTS.map(getReportRow)
      .filter(({ report, product }) => {
        if (status !== 'all' && report.status !== status) return false
        if (period !== 'all' && !report.reportingStart.startsWith(period)) return false
        if (author !== 'all' && report.authorId !== author) return false
        if (!q) return true
        return [report.title, product?.name, product?.activeSubstance].some((v) => v?.toLowerCase().includes(q))
      })
      .sort((a, b) => b.report.lastModified.localeCompare(a.report.lastModified))
  }, [query, status, period, author])

  const filtersActive = query || status !== 'all' || period !== 'all' || author !== 'all'

  function clearFilters() {
    setQuery('')
    setStatus('all')
    setPeriod('all')
    setAuthor('all')
  }

  return (
    <section className="flex flex-col rounded-lg border bg-card" aria-label="PSUR reports">
      <div className="flex flex-col gap-3 border-b px-4 py-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap items-center gap-2">
          <SearchField value={query} onChange={setQuery} placeholder="Search product, substance or title" label="Search reports" />
          <SimpleSelect value={status} onValueChange={setStatus} options={STATUS_OPTIONS} label="Filter by status" />
          <SimpleSelect value={period} onValueChange={setPeriod} options={PERIOD_OPTIONS} label="Filter by reporting period" />
          <SimpleSelect value={author} onValueChange={setAuthor} options={AUTHOR_OPTIONS} label="Filter by assigned user" />
          {filtersActive ? (
            <Button variant="ghost" size="sm" onClick={clearFilters}>
              <X data-icon="inline-start" /> Clear
            </Button>
          ) : null}
        </div>
        <div className="flex items-center gap-3">
          <span className="tabular text-xs text-muted-foreground">
            {rows.length} of {REPORTS.length} reports
          </span>
          <div className="flex rounded-md border p-0.5" role="group" aria-label="View mode">
            {(
              [
                { value: 'table', icon: Rows3, label: 'Table view' },
                { value: 'list', icon: LayoutList, label: 'Compact list view' },
              ] as const
            ).map((option) => (
              <button
                key={option.value}
                type="button"
                aria-label={option.label}
                aria-pressed={view === option.value}
                onClick={() => setView(option.value)}
                className={cn(
                  'flex size-7 items-center justify-center rounded-sm text-muted-foreground transition-colors',
                  view === option.value ? 'bg-secondary text-foreground' : 'hover:text-foreground',
                )}
              >
                <option.icon className="size-4" aria-hidden />
              </button>
            ))}
          </div>
        </div>
      </div>

      {REPORTS.length === 0 ? (
        <EmptyState
          icon={FileStack}
          title="No PSUR reports yet"
          description="Create your first PSUR workspace to start organising product information, evidence and review."
          action={<Button render={<Link href="/psur/new" />}>Create New PSUR</Button>}
        />
      ) : rows.length === 0 ? (
        <EmptyState
          icon={FileStack}
          title="No reports match these filters"
          description="Adjust your search or filters to find the report you are looking for."
          action={<Button variant="outline" onClick={clearFilters}>Clear filters</Button>}
        />
      ) : view === 'table' ? (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[1080px] text-sm">
            <thead className="bg-secondary/60 text-left text-xs text-muted-foreground">
              <tr>
                {['Report', 'Product / substance', 'Reporting interval', 'Due date', 'Status', 'Progress', 'Author', 'Last modified'].map((h) => (
                  <th key={h} scope="col" className="px-4 py-2.5 font-medium">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y">
              {rows.map(({ report, product, completion, readiness }) => {
                const days = daysUntil(report.dueDate)
                const overdueSoon = days <= 14 && report.status !== 'approved' && report.status !== 'archived'
                return (
                  <tr key={report.id} onClick={() => router.push(`/psur/${report.id}`)} className="cursor-pointer transition-colors hover:bg-secondary/50">
                    <td className="px-4 py-3">
                      <Link href={`/psur/${report.id}`} onClick={(e) => e.stopPropagation()} className="font-medium text-foreground hover:underline">
                        {report.title}
                      </Link>
                      <p className="text-xs text-muted-foreground">{report.reportType}</p>
                    </td>
                    <td className="max-w-56 px-4 py-3">
                      <p className="line-clamp-1 text-foreground">{product?.name}</p>
                      <p className="line-clamp-1 text-xs text-muted-foreground">{product?.activeSubstance}</p>
                    </td>
                    <td className="tabular px-4 py-3 whitespace-nowrap text-muted-foreground">{formatInterval(report.reportingStart, report.reportingEnd)}</td>
                    <td className="tabular px-4 py-3 whitespace-nowrap">
                      <span className={cn(overdueSoon ? 'font-medium text-warning' : 'text-muted-foreground')}>{formatDate(report.dueDate)}</span>
                    </td>
                    <td className="px-4 py-3"><ReportStatusBadge status={report.status} /></td>
                    <td className="px-4 py-3"><ProgressCell completion={completion} readiness={readiness} /></td>
                    <td className="px-4 py-3"><UserAvatar userId={report.authorId} showName /></td>
                    <td className="tabular px-4 py-3 whitespace-nowrap text-muted-foreground">{formatDate(report.lastModified)}</td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      ) : (
        <ul className="divide-y">
          {rows.map(({ report, product, completion }) => (
            <li key={report.id}>
              <Link href={`/psur/${report.id}`} className="flex flex-wrap items-center gap-x-4 gap-y-1 px-4 py-2.5 transition-colors hover:bg-secondary/50">
                <span className="min-w-0 flex-1 truncate text-sm font-medium text-foreground">{report.title}</span>
                <span className="hidden truncate text-xs text-muted-foreground md:inline md:max-w-56">{product?.activeSubstance}</span>
                <span className="tabular text-xs text-muted-foreground">Due {formatDate(report.dueDate)}</span>
                <span className="tabular w-10 text-right text-xs text-muted-foreground">{completion}%</span>
                <ReportStatusBadge status={report.status} />
              </Link>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}
