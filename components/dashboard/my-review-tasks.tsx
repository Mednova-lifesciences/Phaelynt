import Link from 'next/link'
import { ClipboardCheck, MessageSquare } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { EmptyState, Panel } from '@/components/shared/primitives'
import { ReviewStatusBadge } from '@/components/shared/status-badge'
import { CURRENT_USER_ID, getMember } from '@/lib/mock-data/people-products'
import { getReport } from '@/lib/mock-data/reports'
import { getOpenComments, getReviewItemsFor } from '@/lib/mock-data/selectors'
import { formatDate } from '@/lib/format'

export function MyReviewTasks() {
  const items = getReviewItemsFor(CURRENT_USER_ID)
  return (
    <Panel
      title="My review tasks"
      description="Waiting for your attention"
      action={
        <Button variant="ghost" size="sm" render={<Link href="/reviews" />}>
          Queue
        </Button>
      }
    >
      {items.length === 0 ? (
        <EmptyState icon={ClipboardCheck} title="Nothing to review" description="Sections submitted to you for review will appear here." />
      ) : (
        <ul className="divide-y">
          {items.map((item) => {
            const report = getReport(item.reportId)
            if (!report) return null
            const comments = getOpenComments(report.id).length
            return (
              <li key={item.id}>
                <Link href={`/psur/${report.id}?section=${item.sectionIds[0]}`} className="flex flex-col gap-1.5 px-4 py-3 transition-colors hover:bg-secondary/50">
                  <div className="flex items-start justify-between gap-2">
                    <span className="text-sm font-medium text-foreground">{report.title}</span>
                    <ReviewStatusBadge status={item.status} />
                  </div>
                  <p className="text-xs text-muted-foreground">
                    {item.sectionIds.length} {item.sectionIds.length === 1 ? 'section' : 'sections'} from {getMember(item.submittedById)?.name} ·{' '}
                    {formatDate(item.submittedAt)}
                  </p>
                  {comments > 0 ? (
                    <span className="inline-flex items-center gap-1 text-xs text-muted-foreground">
                      <MessageSquare className="size-3" aria-hidden /> {comments} open {comments === 1 ? 'comment' : 'comments'}
                    </span>
                  ) : null}
                </Link>
              </li>
            )
          })}
        </ul>
      )}
    </Panel>
  )
}
