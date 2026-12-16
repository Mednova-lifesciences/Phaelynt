'use client'

import Link from 'next/link'
import { useState } from 'react'
import { AlertCircle, ArrowLeft, ArrowRight, Check, FlaskConical, Pencil } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { ToneBadge } from '@/components/shared/status-badge'
import { cn } from '@/lib/utils'
import { REVIEW_STEP, WIZARD_STEPS, validateStep, type FieldState } from './wizard-config'
import { WizardFieldInput } from './wizard-field'

const ALL_STEPS = [...WIZARD_STEPS, REVIEW_STEP]

export function CreatePsurWizard() {
  const [stepIndex, setStepIndex] = useState(0)
  const [values, setValues] = useState<Record<string, string>>({})
  const [states, setStates] = useState<Record<string, FieldState>>({})
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [visited, setVisited] = useState(0)
  const [created, setCreated] = useState(false)

  const isReview = stepIndex === WIZARD_STEPS.length
  const step = WIZARD_STEPS[stepIndex]

  function updateValue(key: string, value: string) {
    setValues((current) => ({ ...current, [key]: value }))
    setStates((current) => ({ ...current, [key]: value.trim() ? 'provided' : 'not-provided' }))
    if (errors[key]) setErrors(({ [key]: _removed, ...rest }) => rest)
  }

  function updateState(key: string, state: FieldState) {
    setStates((current) => ({ ...current, [key]: state }))
    if (state !== 'provided') setValues((current) => ({ ...current, [key]: '' }))
  }

  function goTo(index: number) {
    if (index > stepIndex && step) {
      const stepErrors = validateStep(step, values)
      setErrors(stepErrors)
      if (Object.keys(stepErrors).length) {
        document.getElementById(`field-${Object.keys(stepErrors)[0]}`)?.focus()
        return
      }
    }
    setErrors({})
    setStepIndex(index)
    setVisited((v) => Math.max(v, index))
  }

  if (created) {
    return (
      <section className="flex flex-col items-start gap-4 rounded-lg border bg-card p-6">
        <span className="flex size-10 items-center justify-center rounded-lg border border-warning/30 bg-warning-soft text-warning">
          <FlaskConical className="size-5" aria-hidden />
        </span>
        <div className="flex flex-col gap-1">
          <h2 className="text-lg font-semibold text-foreground">Workspace prepared in prototype mode</h2>
          <p className="max-w-xl text-sm leading-relaxed text-muted-foreground">
            {values.productName} — {values.activeSubstance}. Storage is not connected yet, so this workspace has not been saved and will be lost when you leave
            this page. You can explore the sample workspace to see how a report is structured.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button render={<Link href="/psur/psur-2026-014" />}>Open sample workspace</Button>
          <Button variant="outline" onClick={() => setCreated(false)}>Back to summary</Button>
        </div>
      </section>
    )
  }

  return (
    <div className="grid gap-6 md:grid-cols-[220px_minmax(0,1fr)]">
      <nav aria-label="Wizard steps">
        <ol className="flex gap-2 overflow-x-auto md:flex-col md:gap-1">
          {ALL_STEPS.map((s, index) => {
            const done = index < stepIndex
            const current = index === stepIndex
            const reachable = index <= visited
            return (
              <li key={s.id} className="shrink-0">
                <button
                  type="button"
                  disabled={!reachable}
                  onClick={() => goTo(index)}
                  aria-current={current ? 'step' : undefined}
                  className={cn(
                    'flex w-full items-center gap-3 rounded-md px-2.5 py-2 text-left text-sm transition-colors',
                    current ? 'bg-secondary font-medium text-foreground' : 'text-muted-foreground',
                    reachable && !current && 'hover:bg-secondary/60 hover:text-foreground',
                    !reachable && 'cursor-not-allowed opacity-60',
                  )}
                >
                  <span
                    className={cn(
                      'flex size-6 shrink-0 items-center justify-center rounded-full border text-xs tabular',
                      done && 'border-primary bg-primary text-primary-foreground',
                      current && 'border-primary text-primary',
                    )}
                  >
                    {done ? <Check className="size-3.5" aria-hidden /> : index + 1}
                  </span>
                  <span className="whitespace-nowrap">{s.title}</span>
                </button>
              </li>
            )
          })}
        </ol>
      </nav>

      <section className="flex flex-col rounded-lg border bg-card">
        <header className="flex flex-col gap-1 border-b px-5 py-4">
          <p className="text-xs font-medium text-muted-foreground">
            Step {stepIndex + 1} of {ALL_STEPS.length}
          </p>
          <h2 className="text-base font-semibold text-foreground">{ALL_STEPS[stepIndex].title}</h2>
          <p className="text-sm text-muted-foreground">{ALL_STEPS[stepIndex].description}</p>
        </header>

        <div className="flex flex-col gap-5 px-5 py-5">
          {Object.keys(errors).length > 0 ? (
            <div role="alert" className="flex items-start gap-2 rounded-md border border-destructive/30 bg-destructive/5 px-3 py-2 text-sm text-destructive">
              <AlertCircle className="mt-0.5 size-4 shrink-0" aria-hidden />
              <p>Complete the {Object.keys(errors).length} highlighted {Object.keys(errors).length === 1 ? 'field' : 'fields'} before continuing.</p>
            </div>
          ) : null}

          {isReview ? (
            <ReviewSummary values={values} states={states} onEdit={goTo} />
          ) : (
            <>
              <p className="text-xs text-muted-foreground">
                Fields marked <span className="font-medium text-destructive">*</span> are required.
              </p>
              <div className="grid gap-5 sm:grid-cols-2">
                {step.fields.map((field) => (
                  <WizardFieldInput
                    key={field.key}
                    field={field}
                    value={values[field.key] ?? ''}
                    state={states[field.key] ?? 'not-provided'}
                    error={errors[field.key]}
                    onChange={(v) => updateValue(field.key, v)}
                    onStateChange={(s) => updateState(field.key, s)}
                  />
                ))}
              </div>
            </>
          )}
        </div>

        <footer className="flex items-center justify-between gap-2 border-t px-5 py-3">
          {stepIndex === 0 ? (
            <Button variant="ghost" render={<Link href="/psur" />}>Cancel</Button>
          ) : (
            <Button variant="outline" onClick={() => goTo(stepIndex - 1)}>
              <ArrowLeft data-icon="inline-start" /> Back
            </Button>
          )}
          {isReview ? (
            <Button onClick={() => setCreated(true)}>Create PSUR Workspace</Button>
          ) : (
            <Button onClick={() => goTo(stepIndex + 1)}>
              Continue <ArrowRight data-icon="inline-end" />
            </Button>
          )}
        </footer>
      </section>
    </div>
  )
}

const STATE_LABEL: Record<Exclude<FieldState, 'provided'>, { label: string; tone: 'muted' | 'warning' | 'neutral' }> = {
  'not-provided': { label: 'Not provided', tone: 'muted' },
  'pending-verification': { label: 'Pending verification', tone: 'warning' },
  'not-applicable': { label: 'Not applicable', tone: 'neutral' },
}

function ReviewSummary({
  values,
  states,
  onEdit,
}: {
  values: Record<string, string>
  states: Record<string, FieldState>
  onEdit: (index: number) => void
}) {
  return (
    <div className="flex flex-col gap-4">
      {WIZARD_STEPS.map((step, index) => (
        <section key={step.id} className="rounded-md border">
          <header className="flex items-center justify-between border-b bg-secondary/40 px-4 py-2">
            <h3 className="text-sm font-semibold text-foreground">{step.title}</h3>
            <Button variant="ghost" size="sm" onClick={() => onEdit(index)}>
              <Pencil data-icon="inline-start" /> Edit
            </Button>
          </header>
          <dl className="grid gap-x-6 gap-y-3 px-4 py-3 sm:grid-cols-2">
            {step.fields.map((field) => {
              const value = values[field.key]?.trim()
              const state = states[field.key] ?? 'not-provided'
              return (
                <div key={field.key} className="flex flex-col gap-0.5">
                  <dt className="text-xs text-muted-foreground">{field.label}</dt>
                  <dd className="text-sm text-foreground">
                    {value ? (
                      <span className="whitespace-pre-line">{value}</span>
                    ) : (
                      <ToneBadge {...STATE_LABEL[state === 'provided' ? 'not-provided' : state]} />
                    )}
                  </dd>
                </div>
              )
            })}
          </dl>
        </section>
      ))}
    </div>
  )
}
