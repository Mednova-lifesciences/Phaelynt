import Link from 'next/link'
import { CheckCircle2, FilePlus2, MessageSquare, PencilLine, Upload, type LucideIcon } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Panel } from '@/components/shared/primitives'
import { AUDIT_EVENTS } from '@/lib/mock-data/documents-audit'
import { getMember } from '@/lib/mock-data/people-products'
import { formatDateTime } from '@/lib/format'
import type { AuditEvent } from '@/lib/types'

const ICONS: Partial<Record<AuditEvent['eventType'], LucideIcon>> = {
  report: FilePlus2,
  document: Upload,
  section: PencilLine,
  comment: MessageSquare,
  review: CheckCircle2,
}

export function RecentActivity() {
  const events = AUDIT_EVENTS.slice(0, 6)
  return (
    <Panel
      title="Recent activity"
      description="Latest changes across your workspace"
      action={
        <Button variant="ghost" size="sm" render={<Link href="/audit" />}>
          Audit trail
        </Button>
      }
    >
      <ol className="flex flex-col px-4 py-2">
        {events.map((event, index) => {
          const Icon = ICONS[event.eventType] ?? PencilLine
          return (
            <li key={event.id} className="relative flex gap-3 py-2.5">
              {index < events.length - 1 ? <span aria-hidden className="absolute top-9 bottom-0 left-3.5 w-px bg-border" /> : null}
              <span className="flex size-7 shrink-0 items-center justify-center rounded-full border bg-card text-muted-foreground">
                <Icon className="size-3.5" aria-hidden />
              </span>
              <div className="flex min-w-0 flex-col gap-0.5">
                <p className="text-sm text-foreground">
                  <span className="font-medium">{getMember(event.userId)?.name}</span>{' '}
                  <span className="text-muted-foreground">{event.action.toLowerCase()}</span> · {event.entity}
                </p>
                <p className="text-xs text-muted-foreground">{formatDateTime(event.timestamp)}</p>
              </div>
            </li>
          )
        })}
      </ol>
    </Panel>
  )
}
