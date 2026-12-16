import { cn } from '@/lib/utils'

/** Phaelynt mark: a document page with a traced line — content linked to its source. */
export function PhaelyntMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 28 28" className={cn('text-primary', className)} role="img" aria-label="Phaelynt">
      <rect width="28" height="28" rx="6" fill="currentColor" />
      <path d="M9 7.5h7.5L20 11v9.5H9z" fill="none" stroke="var(--primary-foreground)" strokeWidth="1.6" strokeLinejoin="round" />
      <path d="M12 14.5h5M12 17.5h3" stroke="var(--primary-foreground)" strokeWidth="1.6" strokeLinecap="round" />
      <circle cx="20" cy="20.5" r="2.6" fill="var(--teal)" stroke="currentColor" strokeWidth="1.2" />
    </svg>
  )
}
