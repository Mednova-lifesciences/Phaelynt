import { CalendarClock, ClipboardCheck, FileStack, PenLine, type LucideIcon } from 'lucide-react'
import { REPORTS } from '@/lib/mock-data/reports'
import { getUpcomingDeadlines } from '@/lib/mock-data/selectors'
import { daysUntil } from '@/lib/format'

interface Kpi {
  label: string
  value: number
  context: string
  icon: LucideIcon
}

export function KpiCards() {
  const inProgress = REPORTS.filter((r) => r.status === 'drafting' || r.status === 'changes-requested').length
  const awaitingReview = REPORTS.filter((r) => r.status === 'in-review').length
  const upcoming = getUpcomingDeadlines(30)
  const nextDue = upcoming[0]
  const archived = REPORTS.filter((r) => r.status === 'archived').length

  const kpis: Kpi[] = [
    { label: 'Total PSUR reports', value: REPORTS.length, context: `${archived} archived`, icon: FileStack },
    { label: 'In progress', value: inProgress, context: 'Drafting or changes requested', icon: PenLine },
    { label: 'Awaiting review', value: awaitingReview, context: 'Submitted to a reviewer', icon: ClipboardCheck },
    {
      label: 'Deadlines in 30 days',
      value: upcoming.length,
      context: nextDue ? `Next in ${daysUntil(nextDue.dueDate)} days` : 'None scheduled',
      icon: CalendarClock,
    },
  ]

  return (
    <ul className="grid grid-cols-2 gap-3 lg:grid-cols-4">
      {kpis.map((kpi) => (
        <li key={kpi.label} className="flex flex-col gap-3 rounded-lg border bg-card p-4">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-medium text-muted-foreground">{kpi.label}</span>
            <kpi.icon className="size-4 text-muted-foreground" aria-hidden />
          </div>
          <div className="flex flex-col gap-0.5">
            <span className="tabular text-2xl font-semibold tracking-tight text-foreground">{kpi.value}</span>
            <span className="text-xs text-muted-foreground">{kpi.context}</span>
          </div>
        </li>
      ))}
    </ul>
  )
}
