'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useMemo, useState } from 'react'
import { ArrowDown, ArrowUp, ArrowUpDown, FileStack, MoreHorizontal } from 'lucide-react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { Pagination, SearchField, SimpleSelect } from '@/components/shared/controls'
import { EmptyState, Panel, UserAvatar } from '@/components/shared/primitives'
import { ProgressCell } from '@/components/shared/progress-cell'
import { ReportStatusBadge } from '@/components/shared/status-badge'
import { REPORTS } from '@/lib/mock-data/reports'
import { getReportRow } from '@/lib/mock-data/selectors'
import { REPORT_STATUS } from '@/lib/status'
import { formatDate, formatInterval } from '@/lib/format'
import { cn } from '@/lib/utils'

type SortKey = 'title' | 'period' | 'completion' | 'updated'
const PAGE_SIZE = 5

const STATUS_OPTIONS = [{ value: 'all', label: 'All statuses' }, ...Object.entries(REPORT_STATUS).map(([value, meta]) => ({ value, label: meta.label }))]

export function ActiveReportsTable() {
  const router = useRouter()
  const [query, setQuery] = useState('')
  const [status, setStatus] = useState('all')
  const [sort, setSort] = useState<{ key: SortKey; dir: 'asc' | 'desc' }>({ key: 'updated', dir: 'desc' })
  const [page, setPage] = useState(0)

  const rows = useMemo(() => {
    const q = query.toLowerCase()
    const filtered = REPORTS.map(getReportRow).filter(({ report, product }) => {
      if (status !== 'all' && report.status !== status) return false
      if (!q) return true
      return report.title.toLowerCase().includes(q) || (product?.name.toLowerCase().includes(q) ?? false)
    })
    const factor = sort.dir === 'asc' ? 1 : -1
    return filtered.sort((a, b) => {
      switch (sort.key) {
        case 'title':
          return a.report.title.localeCompare(b.report.title) * factor
        case 'period':
          return a.report.reportingStart.localeCompare(b.report.reportingStart) * factor
        case 'completion':
          return (a.completion - b.completion) * factor
        default:
          return a.report.lastModified.localeCompare(b.report.lastModified) * factor
      }
    })
  }, [query, status, sort])

  const pageCount = Math.ceil(rows.length / PAGE_SIZE)
  const safePage = Math.min(page, Math.max(0, pageCount - 1))
  const visible = rows.slice(safePage * PAGE_SIZE, safePage * PAGE_SIZE + PAGE_SIZE)

  function toggleSort(key: SortKey) {
    setSort((current) => (current.key === key ? { key, dir: current.dir === 'asc' ? 'desc' : 'asc' } : { key, dir: 'desc' }))
  }

  function SortHeader({ label, sortKey, className }: { label: string; sortKey: SortKey; className?: string }) {
    const active = sort.key === sortKey
    const Icon = !active ? ArrowUpDown : sort.dir === 'asc' ? ArrowUp : ArrowDown
    return (
      <th scope="col" aria-sort={active ? (sort.dir === 'asc' ? 'ascending' : 'descending') : 'none'} className={cn('px-4 py-2.5 font-medium', className)}>
        <button type="button" onClick={() => toggleSort(sortKey)} className="inline-flex items-center gap-1 hover:text-foreground">
          {label}
          <Icon className={cn('size-3', active ? 'text-foreground' : 'opacity-50')} aria-hidden />
        </button>
      </th>
    )
  }

  return (
    <Panel
      title="PSUR reports"
      description="Content progress measures populated sections only. Review progress measures reviewer approval and verified evidence."
      action={
        <Button variant="ghost" size="sm" render={<Link href="/psur" />}>
          View all
        </Button>
      }
    >
      <div className="flex flex-col gap-2 border-b px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
        <SearchField
          value={query}
          onChange={(value) => {
            setQuery(value)
            setPage(0)
          }}
          placeholder="Search report or product"
          label="Search reports"
        />
        <SimpleSelect
          value={status}
          onValueChange={(value) => {
            setStatus(value)
            setPage(0)
          }}
          options={STATUS_OPTIONS}
          label="Filter by status"
        />
      </div>

      {visible.length === 0 ? (
        <EmptyState icon={FileStack} title="No reports match these filters" description="Clear the search or choose a different status to see more reports." />
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[920px] text-sm">
            <thead className="bg-secondary/60 text-left text-xs text-muted-foreground">
              <tr>
                <SortHeader label="Report" sortKey="title" />
                <th scope="col" className="px-4 py-2.5 font-medium">Product</th>
                <SortHeader label="Reporting period" sortKey="period" />
                <SortHeader label="Progress" sortKey="completion" />
                <th scope="col" className="px-4 py-2.5 font-medium">Status</th>
                <SortHeader label="Last updated" sortKey="updated" />
                <th scope="col" className="px-4 py-2.5 font-medium">Assigned to</th>
                <th scope="col" className="px-4 py-2.5 font-medium"><span className="sr-only">Actions</span></th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {visible.map(({ report, product, completion, readiness }) => (
                <tr
                  key={report.id}
                  onClick={() => router.push(`/psur/${report.id}`)}
                  className="cursor-pointer align-middle transition-colors hover:bg-secondary/50"
                >
                  <td className="px-4 py-3">
                    <Link href={`/psur/${report.id}`} onClick={(event) => event.stopPropagation()} className="font-medium text-foreground hover:underline">
                      {report.title}
                    </Link>
                    <p className="font-mono text-[11px] text-muted-foreground">{report.id.toUpperCase()}</p>
                  </td>
                  <td className="max-w-48 px-4 py-3 text-muted-foreground"><span className="line-clamp-2">{product?.name}</span></td>
                  <td className="tabular px-4 py-3 whitespace-nowrap text-muted-foreground">{formatInterval(report.reportingStart, report.reportingEnd)}</td>
                  <td className="px-4 py-3"><ProgressCell completion={completion} readiness={readiness} /></td>
                  <td className="px-4 py-3"><ReportStatusBadge status={report.status} /></td>
                  <td className="tabular px-4 py-3 whitespace-nowrap text-muted-foreground">{formatDate(report.lastModified)}</td>
                  <td className="px-4 py-3"><UserAvatar userId={report.authorId} showName /></td>
                  <td className="px-2 py-3" onClick={(event) => event.stopPropagation()}>
                    <DropdownMenu>
                      <DropdownMenuTrigger render={<Button variant="ghost" size="icon-sm" aria-label={`Actions for ${report.title}`} />}>
                        <MoreHorizontal />
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem onClick={() => router.push(`/psur/${report.id}`)}>Open workspace</DropdownMenuItem>
                        <DropdownMenuItem onClick={() => router.push('/reviews')}>View review status</DropdownMenuItem>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem onClick={() => toast.info('Archiving is not available in this prototype.')}>Archive</DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      <Pagination page={safePage} pageCount={pageCount} total={rows.length} pageSize={PAGE_SIZE} onPageChange={setPage} />
    </Panel>
  )
}
