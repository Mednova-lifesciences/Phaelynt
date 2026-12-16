'use client'

import { Search } from 'lucide-react'
import { Input } from '@/components/ui/input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { cn } from '@/lib/utils'

export interface Option {
  value: string
  label: string
}

export function SimpleSelect({
  value,
  onValueChange,
  options,
  placeholder,
  label,
  className,
  id,
  invalid,
}: {
  value: string
  onValueChange: (value: string) => void
  options: Option[]
  placeholder?: string
  label: string
  className?: string
  id?: string
  invalid?: boolean
}) {
  return (
    <Select items={options} value={value || null} onValueChange={(next) => onValueChange((next as string) ?? '')}>
      <SelectTrigger id={id} aria-label={label} aria-invalid={invalid || undefined} className={cn('h-8 min-w-36 bg-card', className)}>
        <SelectValue placeholder={placeholder} />
      </SelectTrigger>
      <SelectContent>
        {options.map((option) => (
          <SelectItem key={option.value} value={option.value}>
            {option.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  )
}

export function SearchField({
  value,
  onChange,
  placeholder,
  label,
  className,
}: {
  value: string
  onChange: (value: string) => void
  placeholder: string
  label: string
  className?: string
}) {
  return (
    <div className={cn('relative w-full sm:w-72', className)}>
      <Search className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden />
      <Input
        type="search"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        aria-label={label}
        className="h-8 bg-card pl-8"
      />
    </div>
  )
}

export function Pagination({
  page,
  pageCount,
  total,
  pageSize,
  onPageChange,
}: {
  page: number
  pageCount: number
  total: number
  pageSize: number
  onPageChange: (page: number) => void
}) {
  const start = total === 0 ? 0 : page * pageSize + 1
  const end = Math.min(total, (page + 1) * pageSize)
  return (
    <nav aria-label="Pagination" className="flex items-center justify-between gap-3 border-t px-4 py-2.5 text-xs text-muted-foreground">
      <p className="tabular">
        {start}–{end} of {total}
      </p>
      <div className="flex items-center gap-1">
        <button
          type="button"
          onClick={() => onPageChange(page - 1)}
          disabled={page === 0}
          className="rounded-md border bg-card px-2.5 py-1 font-medium text-foreground hover:bg-secondary disabled:opacity-40"
        >
          Previous
        </button>
        <span className="tabular px-2">
          Page {pageCount === 0 ? 0 : page + 1} of {pageCount}
        </span>
        <button
          type="button"
          onClick={() => onPageChange(page + 1)}
          disabled={page >= pageCount - 1}
          className="rounded-md border bg-card px-2.5 py-1 font-medium text-foreground hover:bg-secondary disabled:opacity-40"
        >
          Next
        </button>
      </div>
    </nav>
  )
}
