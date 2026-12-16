import type { LucideIcon } from 'lucide-react'
import { FlaskConical } from 'lucide-react'
import { cn } from '@/lib/utils'
import { getMember } from '@/lib/mock-data/people-products'

export function PageHeader({
  title,
  description,
  actions,
  eyebrow,
}: {
  title: string
  description?: string
  actions?: React.ReactNode
  eyebrow?: React.ReactNode
}) {
  return (
    <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
      <div className="flex min-w-0 flex-col gap-1">
        {eyebrow}
        <h1 className="text-2xl font-semibold tracking-tight text-balance text-foreground">{title}</h1>
        {description ? <p className="max-w-2xl text-sm leading-relaxed text-pretty text-muted-foreground">{description}</p> : null}
      </div>
      {actions ? <div className="flex shrink-0 flex-wrap items-center gap-2">{actions}</div> : null}
    </div>
  )
}

export function Panel({
  title,
  description,
  action,
  children,
  className,
  bodyClassName,
}: {
  title?: React.ReactNode
  description?: string
  action?: React.ReactNode
  children: React.ReactNode
  className?: string
  bodyClassName?: string
}) {
  return (
    <section className={cn('flex flex-col rounded-lg border bg-card', className)}>
      {title ? (
        <header className="flex items-start justify-between gap-3 border-b px-4 py-3">
          <div className="flex min-w-0 flex-col gap-0.5">
            <h2 className="text-sm font-semibold text-foreground">{title}</h2>
            {description ? <p className="text-xs text-muted-foreground">{description}</p> : null}
          </div>
          {action}
        </header>
      ) : null}
      <div className={cn('flex flex-col', bodyClassName)}>{children}</div>
    </section>
  )
}

export function EmptyState({
  icon: Icon,
  title,
  description,
  action,
  className,
}: {
  icon: LucideIcon
  title: string
  description: string
  action?: React.ReactNode
  className?: string
}) {
  return (
    <div className={cn('flex flex-col items-center justify-center gap-3 px-6 py-10 text-center', className)}>
      <span className="flex size-10 items-center justify-center rounded-lg border bg-secondary text-muted-foreground">
        <Icon className="size-5" aria-hidden />
      </span>
      <div className="flex max-w-sm flex-col gap-1">
        <p className="text-sm font-medium text-foreground">{title}</p>
        <p className="text-sm leading-relaxed text-muted-foreground">{description}</p>
      </div>
      {action}
    </div>
  )
}

/** A thin labelled meter. `tone` distinguishes content completion from quality readiness. */
export function Meter({
  value,
  tone = 'primary',
  className,
  label,
}: {
  value: number
  tone?: 'primary' | 'teal' | 'warning'
  className?: string
  label: string
}) {
  const bar = tone === 'teal' ? 'bg-teal' : tone === 'warning' ? 'bg-warning' : 'bg-primary'
  return (
    <div
      role="meter"
      aria-label={label}
      aria-valuenow={value}
      aria-valuemin={0}
      aria-valuemax={100}
      className={cn('h-1.5 w-full overflow-hidden rounded-full bg-secondary', className)}
    >
      <div className={cn('h-full rounded-full transition-[width] duration-500', bar)} style={{ width: `${value}%` }} />
    </div>
  )
}

export function SampleDataNotice({ className, children }: { className?: string; children?: React.ReactNode }) {
  return (
    <div className={cn('flex items-start gap-2 rounded-md border border-dashed border-warning/30 bg-warning-soft px-3 py-2 text-xs leading-relaxed text-warning', className)}>
      <FlaskConical className="mt-0.5 size-3.5 shrink-0" aria-hidden />
      <p>{children ?? 'Sample workspace. All products, reports, people and documents shown are illustrative and do not represent real regulatory data.'}</p>
    </div>
  )
}

export function UserAvatar({ userId, size = 'sm', showName = false }: { userId: string | null; size?: 'xs' | 'sm' | 'md'; showName?: boolean }) {
  const member = getMember(userId)
  const sizes = { xs: 'size-5 text-[9px]', sm: 'size-6 text-[10px]', md: 'size-8 text-xs' }
  if (!member) {
    return <span className="text-sm text-muted-foreground">Unassigned</span>
  }
  return (
    <span className="inline-flex min-w-0 items-center gap-2">
      <span
        aria-hidden={showName}
        title={showName ? undefined : member.name}
        className={cn('flex shrink-0 items-center justify-center rounded-full bg-primary/8 font-semibold text-primary ring-1 ring-primary/10', sizes[size])}
      >
        {member.initials}
      </span>
      {showName ? <span className="truncate text-sm text-foreground">{member.name}</span> : <span className="sr-only">{member.name}</span>}
    </span>
  )
}

export function FieldRow({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-1 py-2.5 sm:flex-row sm:items-baseline sm:gap-4">
      <dt className="w-48 shrink-0 text-xs font-medium text-muted-foreground">{label}</dt>
      <dd className="min-w-0 text-sm text-foreground">{children}</dd>
    </div>
  )
}

export function NotProvided({ label = 'Not provided' }: { label?: string }) {
  return <span className="text-sm text-muted-foreground italic">{label}</span>
}
