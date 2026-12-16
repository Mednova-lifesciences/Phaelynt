import Link from 'next/link'
import { CalendarCheck } from 'lucide-react'
import { EmptyState, Panel } from '@/components/shared/primitives'
import { ReportStatusBadge } from '@/components/shared/status-badge'
import { getUpcomingDeadlines } from '@/lib/mock-data/selectors'
import { getProduct } from '@/lib/mock-data/people-products'
import { daysUntil, formatDate } from '@/lib/format'
import { cn } from '@/lib/utils'

export function UpcomingDeadlines() {
  const deadlines = getUpcomingDeadlines(90)
  return (
    <Panel title="Upcoming deadlines" description="Active reports due within 90 days">
      {deadlines.length === 0 ? (
        <EmptyState icon={CalendarCheck} title="No upcoming deadlines" description="No active reports are due in the next 90 days." />
      ) : (
        <ul className="divide-y">
          {deadlines.map((report) => {
            const days = daysUntil(report.dueDate)
            const urgent = days <= 14
            return (
              <li key={report.id}>
                <Link href={`/psur/${report.id}`} className="flex items-start gap-3 px-4 py-3 transition-colors hover:bg-secondary/50">
                  <div
                    className={cn(
                      'flex w-12 shrink-0 flex-col items-center rounded-md border py-1 leading-tight',
                      urgent ? 'border-warning/30 bg-warning-soft text-warning' : 'bg-secondary text-foreground',
                    )}
                  >
                    <span className="tabular text-base font-semibold">{days}</span>
                    <span className="text-[10px]">days</span>
                  </div>
                  <div className="flex min-w-0 flex-1 flex-col gap-1">
                    <span className="truncate text-sm font-medium text-foreground">{report.title}</span>
                    <span className="truncate text-xs text-muted-foreground">{getProduct(report.productId)?.name}</span>
                    <div className="flex items-center gap-2">
                      <span className="tabular text-xs text-muted-foreground">Due {formatDate(report.dueDate)}</span>
                      <ReportStatusBadge status={report.status} />
                    </div>
                  </div>
                </Link>
              </li>
            )
          })}
        </ul>
      )}
    </Panel>
  )
}
