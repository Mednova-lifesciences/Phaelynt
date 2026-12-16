/**
 * Fixed reference date for the sample workspace so server and client renders agree.
 * Replace with the real current date once data comes from a backend.
 */
export const SAMPLE_TODAY = '2026-12-16'

const dateFormatter = new Intl.DateTimeFormat('en-GB', { day: '2-digit', month: 'short', year: 'numeric', timeZone: 'UTC' })
const dateTimeFormatter = new Intl.DateTimeFormat('en-GB', {
  day: '2-digit',
  month: 'short',
  year: 'numeric',
  hour: '2-digit',
  minute: '2-digit',
  hour12: false,
  timeZone: 'UTC',
})

export function formatDate(value: string | null | undefined) {
  if (!value) return null
  return dateFormatter.format(new Date(value))
}

export function formatDateTime(value: string | null | undefined) {
  if (!value) return null
  return `${dateTimeFormatter.format(new Date(value))} UTC`
}

export function formatInterval(start: string, end: string) {
  return `${formatDate(start)} – ${formatDate(end)}`
}

export function daysBetween(from: string, to: string) {
  const ms = new Date(to).getTime() - new Date(from).getTime()
  return Math.round(ms / 86_400_000)
}

export function daysUntil(date: string) {
  return daysBetween(SAMPLE_TODAY, date)
}

export function relativeDays(date: string) {
  const days = daysUntil(date)
  if (days === 0) return 'Due today'
  if (days < 0) return `${Math.abs(days)} days overdue`
  return `${days} days remaining`
}

export function formatFileSize(kb: number) {
  return kb >= 1024 ? `${(kb / 1024).toFixed(1)} MB` : `${kb} KB`
}
