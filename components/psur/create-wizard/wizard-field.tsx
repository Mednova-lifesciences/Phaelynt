'use client'

import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { SimpleSelect } from '@/components/shared/controls'
import { cn } from '@/lib/utils'
import type { FieldState, WizardField } from './wizard-config'

const STATE_OPTIONS: Array<{ value: FieldState; label: string }> = [
  { value: 'pending-verification', label: 'Pending verification' },
  { value: 'not-applicable', label: 'Not applicable' },
]

export function WizardFieldInput({
  field,
  value,
  state,
  error,
  onChange,
  onStateChange,
}: {
  field: WizardField
  value: string
  state: FieldState
  error?: string
  onChange: (value: string) => void
  onStateChange: (state: FieldState) => void
}) {
  const id = `field-${field.key}`
  const describedBy = [field.hint ? `${id}-hint` : null, error ? `${id}-error` : null].filter(Boolean).join(' ') || undefined
  const lockedByState = state === 'pending-verification' || state === 'not-applicable'
  const wide = field.type === 'textarea'

  const common = {
    id,
    value,
    'aria-invalid': Boolean(error),
    'aria-required': field.required,
    'aria-describedby': describedBy,
    disabled: lockedByState,
    placeholder: lockedByState ? undefined : field.placeholder,
  }

  return (
    <div className={cn('flex flex-col gap-1.5', wide && 'sm:col-span-2')}>
      <div className="flex items-center justify-between gap-2">
        <Label htmlFor={id}>
          {field.label}
          {field.required ? <span className="text-destructive" aria-hidden> *</span> : null}
          {field.required ? <span className="sr-only"> (required)</span> : null}
        </Label>
        {field.allowStates ? (
          <div className="flex gap-1" role="group" aria-label={`Data state for ${field.label}`}>
            {STATE_OPTIONS.map((option) => {
              const active = state === option.value
              return (
                <button
                  key={option.value}
                  type="button"
                  aria-pressed={active}
                  onClick={() => onStateChange(active ? 'not-provided' : option.value)}
                  className={cn(
                    'rounded-sm border px-1.5 py-0.5 text-[11px] transition-colors',
                    active ? 'border-primary bg-primary/10 text-primary' : 'text-muted-foreground hover:text-foreground',
                  )}
                >
                  {option.label}
                </button>
              )
            })}
          </div>
        ) : null}
      </div>

      {field.type === 'select' ? (
        <SimpleSelect
          id={id}
          value={value}
          onValueChange={onChange}
          placeholder="Select an option"
          options={(field.options ?? []).map((o) => ({ value: o, label: o }))}
          label={field.label}
          invalid={Boolean(error)}
          className="w-full"
        />
      ) : field.type === 'textarea' ? (
        <Textarea {...common} rows={3} onChange={(e) => onChange(e.target.value)} />
      ) : (
        <Input {...common} type={field.type ?? 'text'} onChange={(e) => onChange(e.target.value)} />
      )}

      {lockedByState ? (
        <p className="text-xs text-muted-foreground">Marked as {state === 'not-applicable' ? 'not applicable — justification will be required in the report' : 'pending verification'}.</p>
      ) : field.hint ? (
        <p id={`${id}-hint`} className="text-xs text-muted-foreground">{field.hint}</p>
      ) : !field.required && !value ? (
        <p className="text-xs text-muted-foreground">Left blank, this will be recorded as not provided.</p>
      ) : null}
      {error ? (
        <p id={`${id}-error`} className="text-xs font-medium text-destructive">{error}</p>
      ) : null}
    </div>
  )
}
