'use client'

import { useState } from 'react'
import { Plus, Trash2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { SimpleSelect } from '@/components/shared/controls'
import { DataStateBadge } from '@/components/shared/status-badge'
import { getProduct } from '@/lib/mock-data/people-products'
import { CALCULATIONS } from '@/lib/mock-data/reports'
import { EDITABLE_SECTIONS, sectionLabel } from '@/lib/psur/template'
import { formatDate, formatInterval } from '@/lib/format'
import type { DataState, PSURReport, ReportSectionState, TemplateSection } from '@/lib/types'
import { cn } from '@/lib/utils'

interface BodyProps {
  section: TemplateSection
  state: ReportSectionState
  report: PSURReport
  onContentChange: (content: string) => void
}

export function SectionBody(props: BodyProps) {
  switch (props.section.kind) {
    case 'cover':
      return <CoverBody {...props} />
    case 'executive-summary':
      return <TopicBlocks {...props} />
    case 'list':
      return <GeneratedList {...props} />
    case 'approval-status':
      return <ApprovalStatusBody {...props} />
    case 'exposure':
      return <ExposureBody {...props} />
    case 'tabulation':
      return <TabulationBody {...props} />
    case 'signals':
      return <SignalsBody />
    case 'risks':
      return <RisksBody />
    case 'benefit-risk':
      return <BenefitRiskBody {...props} />
    case 'references':
      return <ReferencesBody />
    default:
      return props.section.topics?.length ? <TopicBlocks {...props} /> : <NarrativeBody {...props} />
  }
}

function Block({ title, children, aside, className }: { title: string; children: React.ReactNode; aside?: React.ReactNode; className?: string }) {
  return (
    <section className={cn('flex flex-col gap-3 rounded-lg border bg-card', className)}>
      <header className="flex items-center justify-between gap-2 border-b px-4 py-2.5">
        <h3 className="text-sm font-semibold text-foreground">{title}</h3>
        {aside}
      </header>
      <div className="flex flex-col gap-4 px-4 pb-4">{children}</div>
    </section>
  )
}

function NarrativeBody({ state, onContentChange, section }: BodyProps) {
  const words = state.content.trim() ? state.content.trim().split(/\s+/).length : 0
  return (
    <Block title="Narrative" aside={<span className="tabular text-xs text-muted-foreground">{words} words</span>}>
      <Textarea
        value={state.content}
        onChange={(e) => onContentChange(e.target.value)}
        rows={12}
        aria-label={`${sectionLabel(section)} narrative`}
        placeholder="Write the narrative for this section. Statements of fact should be supported by linked evidence."
        className="min-h-64 font-sans text-[15px] leading-relaxed"
      />
      {!state.content.trim() ? (
        <p className="text-xs text-muted-foreground">
          An empty section is recorded as <span className="font-medium text-foreground">not provided</span>. If nothing occurred during the interval, state this explicitly and link
          the evidence that confirms it.
        </p>
      ) : null}
    </Block>
  )
}

const TOPIC_STATE_OPTIONS: Array<{ value: DataState; label: string }> = [
  { value: 'not-provided', label: 'Not provided' },
  { value: 'pending-verification', label: 'Pending verification' },
  { value: 'verified', label: 'Verified' },
  { value: 'nil-confirmed', label: 'NIL — confirmed' },
  { value: 'na-justification-required', label: 'N/A — justification required' },
]

function TopicBlocks({ section }: BodyProps) {
  const topics = section.topics ?? []
  const [entries, setEntries] = useState<Record<string, { text: string; state: DataState }>>(() =>
    Object.fromEntries(topics.map((t) => [t, { text: '', state: 'not-provided' as DataState }])),
  )
  return (
    <div className="flex flex-col gap-4">
      {topics.map((topic) => {
        const entry = entries[topic]
        return (
          <Block key={topic} title={topic} aside={<DataStateBadge state={entry.state} />}>
            <Textarea
              value={entry.text}
              rows={3}
              aria-label={topic}
              placeholder="Summary statement"
              onChange={(e) => setEntries((c) => ({ ...c, [topic]: { ...c[topic], text: e.target.value } }))}
            />
            <div className="flex flex-wrap items-center gap-2">
              <Label className="text-xs text-muted-foreground">Data state</Label>
              <SimpleSelect
                value={entry.state}
                onValueChange={(v) => setEntries((c) => ({ ...c, [topic]: { ...c[topic], state: v as DataState } }))}
                options={TOPIC_STATE_OPTIONS}
                label={`Data state for ${topic}`}
                className="min-w-56"
              />
              {entry.state === 'nil-confirmed' && !entry.text.trim() ? (
                <p className="text-xs text-warning">A NIL statement needs a written confirmation and linked evidence.</p>
              ) : null}
            </div>
          </Block>
        )
      })}
    </div>
  )
}

function CoverBody({ report }: BodyProps) {
  const product = getProduct(report.productId)
  const rows: Array<[string, string | null]> = [
    ['Product name', product?.name ?? null],
    ['Active substance', product?.activeSubstance ?? null],
    ['Dosage form and strength', product ? `${product.dosageForm}, ${product.strength}` : null],
    ['Marketing authorisation holder', product?.marketingAuthorisationHolder ?? null],
    ['Marketing authorisation number', product?.marketingAuthorisationNumber ?? null],
    ['International Birth Date', product?.internationalBirthDate ? formatDate(product.internationalBirthDate) : null],
    ['Reporting interval', formatInterval(report.reportingStart, report.reportingEnd)],
    ['Data lock point', formatDate(report.reportingEnd)],
    ['QPPV', null],
    ['Deputy QPPV', null],
  ]
  return (
    <div className="flex flex-col gap-4">
      <Block title="Cover page details">
        <dl className="grid gap-x-6 gap-y-3 sm:grid-cols-2">
          {rows.map(([label, value]) => (
            <div key={label} className="flex flex-col gap-0.5">
              <dt className="text-xs text-muted-foreground">{label}</dt>
              <dd className="text-sm text-foreground">{value ?? <DataStateBadge state="not-provided" />}</dd>
            </div>
          ))}
        </dl>
      </Block>
      <Block title="Signature and date" aside={<DataStateBadge state="not-provided" />}>
        <p className="text-sm leading-relaxed text-muted-foreground">
          Must be applied by the responsible person outside of Phaelynt drafting. Phaelynt never generates signatures or signing dates.
        </p>
      </Block>
    </div>
  )
}

function GeneratedList({ section }: BodyProps) {
  if (section.id === 'toc') {
    return (
      <Block title="Generated from report structure">
        <ol className="flex flex-col gap-1 text-sm">
          {EDITABLE_SECTIONS.filter((s) => s.group === 'main').map((s) => (
            <li key={s.id} style={{ paddingLeft: `${s.depth * 0.75}rem` }} className="text-foreground/80">
              {sectionLabel(s)}
            </li>
          ))}
        </ol>
      </Block>
    )
  }
  return <EditableTable title="Entries" columns={section.id === 'list-abbreviations' ? ['Abbreviation', 'Definition'] : ['Number', 'Title', 'Section']} />
}

function ApprovalStatusBody({ report }: BodyProps) {
  const product = getProduct(report.productId)
  return (
    <EditableTable
      title="Worldwide marketing approval status"
      columns={['Country', 'Approval date', 'Status', 'Trade name', 'Source']}
      initialRows={(product?.authorisationCountries ?? []).map((c) => [c, '', '', product?.name ?? '', ''])}
      footnote="Dates must come from authorisation certificates. Rows with blank dates remain not provided."
    />
  )
}

function ExposureBody({ section, report }: BodyProps) {
  const calc = CALCULATIONS.find((c) => c.sectionId === section.id && report.id === 'psur-2026-014')
  const fields = [
    { key: 'population', label: 'Population / treatment group', unit: null },
    { key: 'interval', label: 'Interval exposure', unit: section.id === 's5-1' ? 'subjects' : 'patient-years' },
    { key: 'cumulative', label: 'Cumulative exposure', unit: section.id === 's5-1' ? 'subjects' : 'patient-years' },
    { key: 'units', label: 'Units distributed (interval)', unit: 'units' },
  ]
  return (
    <div className="flex flex-col gap-4">
      <Block title="Exposure estimate" aside={<span className="tabular text-xs text-muted-foreground">{formatInterval(report.reportingStart, report.reportingEnd)}</span>}>
        <div className="grid gap-4 sm:grid-cols-2">
          {fields.map((f) => (
            <div key={f.key} className="flex flex-col gap-1.5">
              <Label htmlFor={`exp-${f.key}`}>{f.label}</Label>
              <div className="flex items-center gap-2">
                <Input id={`exp-${f.key}`} inputMode={f.unit ? 'decimal' : 'text'} placeholder="Not provided" className="tabular" />
                {f.unit ? <span className="shrink-0 text-xs text-muted-foreground">{f.unit}</span> : null}
              </div>
            </div>
          ))}
        </div>
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="exp-method">Estimation method</Label>
          <Textarea id="exp-method" rows={3} placeholder="Describe how exposure was estimated, including assumptions such as defined daily dose." />
        </div>
      </Block>
      <Block title="Calculation provenance" aside={calc ? <DataStateBadge state={calc.state} /> : null}>
        {calc ? (
          <dl className="flex flex-col gap-2 text-sm">
            <div><dt className="text-xs text-muted-foreground">Calculation</dt><dd className="text-foreground">{calc.label}</dd></div>
            <div><dt className="text-xs text-muted-foreground">Formula</dt><dd className="font-mono text-xs text-foreground">{calc.formula}</dd></div>
            <div><dt className="text-xs text-muted-foreground">Inputs</dt><dd className="text-foreground">{calc.inputs}</dd></div>
          </dl>
        ) : (
          <p className="text-sm text-muted-foreground">No calculation recorded. Figures entered here have no provenance until a calculation and its inputs are linked.</p>
        )}
      </Block>
    </div>
  )
}

function TabulationBody({ section }: BodyProps) {
  return (
    <EditableTable
      title="Summary tabulation"
      columns={['System Organ Class', 'Preferred term', 'Interval (n)', 'Cumulative (n)']}
      numericFrom={2}
      showTotals
      footnote={`Totals are computed from the rows above. Source and calculation provenance for ${sectionLabel(section)} appear in the evidence panel.`}
    />
  )
}

function SignalsBody() {
  return (
    <RecordList
      title="Signals"
      addLabel="Add signal"
      fields={[
        { key: 'name', label: 'Signal name' },
        { key: 'status', label: 'Signal status', options: ['New', 'Ongoing', 'Closed'] },
        { key: 'identified', label: 'Date identified', type: 'date' },
        { key: 'evidence', label: 'Evidence' },
        { key: 'evaluation', label: 'Evaluation summary', long: true },
        { key: 'decision', label: 'Decision', options: ['Refuted', 'Confirmed — new identified risk', 'Confirmed — new potential risk', 'Under evaluation'] },
        { key: 'rationale', label: 'Rationale', long: true },
        { key: 'followUp', label: 'Follow-up plan', long: true },
      ]}
    />
  )
}

function RisksBody() {
  return (
    <RecordList
      title="Risks"
      addLabel="Add risk"
      fields={[
        { key: 'category', label: 'Risk category', options: ['Important identified risk', 'Important potential risk', 'Missing information'] },
        { key: 'name', label: 'Risk' },
        { key: 'description', label: 'Description', long: true },
        { key: 'population', label: 'Affected population' },
        { key: 'evidence', label: 'Evidence' },
        { key: 'characterisation', label: 'Risk characterisation', long: true },
        { key: 'minimisation', label: 'Risk minimisation measures', long: true },
      ]}
    />
  )
}

function BenefitRiskBody(props: BodyProps) {
  return (
    <div className="flex flex-col gap-4">
      <div className="grid gap-4 md:grid-cols-2">
        <Block title="Benefits">
          <Textarea rows={6} aria-label="Benefits" placeholder="Key benefits for the approved indication(s)" />
        </Block>
        <Block title="Risks">
          <Textarea rows={6} aria-label="Risks" placeholder="Key risks considered in the integrated analysis" />
        </Block>
      </div>
      <NarrativeBody {...props} />
      <Block title="Conclusion">
        <SimpleSelect
          value=""
          onValueChange={() => {}}
          placeholder="No conclusion recorded"
          options={[
            { value: 'favourable', label: 'Benefit-risk balance remains favourable' },
            { value: 'changed', label: 'Benefit-risk balance has changed' },
            { value: 'undetermined', label: 'Further evaluation required' },
          ]}
          label="Benefit-risk conclusion"
          className="w-full"
        />
        <p className="text-xs text-muted-foreground">The conclusion must be recorded by the author and confirmed by a reviewer. It is never inferred.</p>
      </Block>
    </div>
  )
}

function ReferencesBody() {
  return <EditableTable title="References" columns={['Citation', 'Source document']} numbered />
}

function EditableTable({
  title,
  columns,
  initialRows,
  numericFrom,
  showTotals,
  numbered,
  footnote,
}: {
  title: string
  columns: string[]
  initialRows?: string[][]
  numericFrom?: number
  showTotals?: boolean
  numbered?: boolean
  footnote?: string
}) {
  const [rows, setRows] = useState<string[][]>(initialRows?.length ? initialRows : [])
  const isNumeric = (i: number) => numericFrom !== undefined && i >= numericFrom
  const total = (i: number) => rows.reduce((sum, r) => sum + (Number.parseFloat(r[i]) || 0), 0)
  const hasNumbers = (i: number) => rows.some((r) => r[i]?.trim())

  return (
    <Block
      title={title}
      aside={
        <Button variant="outline" size="sm" onClick={() => setRows((r) => [...r, columns.map(() => '')])}>
          <Plus data-icon="inline-start" /> Add row
        </Button>
      }
    >
      {rows.length === 0 ? (
        <p className="rounded-md border border-dashed px-3 py-6 text-center text-sm text-muted-foreground">No rows entered. This table is recorded as not provided.</p>
      ) : (
        <div className="overflow-x-auto rounded-md border">
          <table className="w-full min-w-[520px] text-sm">
            <thead className="bg-secondary/60 text-left text-xs text-muted-foreground">
              <tr>
                {numbered ? <th scope="col" className="w-10 px-2 py-2 font-medium">#</th> : null}
                {columns.map((c, i) => (
                  <th key={c} scope="col" className={cn('px-2 py-2 font-medium', isNumeric(i) && 'text-right')}>{c}</th>
                ))}
                <th scope="col" className="w-10"><span className="sr-only">Actions</span></th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {rows.map((row, r) => (
                <tr key={r}>
                  {numbered ? <td className="tabular px-2 text-muted-foreground">[{r + 1}]</td> : null}
                  {columns.map((c, i) => (
                    <td key={c} className="px-1 py-1">
                      <Input
                        value={row[i]}
                        aria-label={`${c}, row ${r + 1}`}
                        inputMode={isNumeric(i) ? 'numeric' : undefined}
                        className={cn('h-8 border-transparent bg-transparent shadow-none focus-visible:border-input', isNumeric(i) && 'tabular text-right')}
                        onChange={(e) => setRows((all) => all.map((x, xi) => (xi === r ? x.map((v, vi) => (vi === i ? e.target.value : v)) : x)))}
                      />
                    </td>
                  ))}
                  <td className="px-1">
                    <Button variant="ghost" size="icon-sm" aria-label={`Remove row ${r + 1}`} onClick={() => setRows((all) => all.filter((_, xi) => xi !== r))}>
                      <Trash2 />
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
            {showTotals ? (
              <tfoot className="border-t bg-secondary/40 text-sm font-medium">
                <tr>
                  {columns.map((c, i) => (
                    <td key={c} className={cn('px-3 py-2', isNumeric(i) && 'tabular text-right')}>
                      {i === 0 ? 'Total' : isNumeric(i) ? (hasNumbers(i) ? total(i) : '—') : ''}
                    </td>
                  ))}
                  <td />
                </tr>
              </tfoot>
            ) : null}
          </table>
        </div>
      )}
      {footnote ? <p className="text-xs text-muted-foreground">{footnote}</p> : null}
    </Block>
  )
}

interface RecordField {
  key: string
  label: string
  options?: string[]
  type?: 'date'
  long?: boolean
}

function RecordList({ title, addLabel, fields }: { title: string; addLabel: string; fields: RecordField[] }) {
  const [records, setRecords] = useState<Array<Record<string, string>>>([])
  const update = (index: number, key: string, value: string) => setRecords((all) => all.map((r, i) => (i === index ? { ...r, [key]: value } : r)))

  return (
    <div className="flex flex-col gap-4">
      {records.length === 0 ? (
        <Block title={title}>
          <p className="rounded-md border border-dashed px-3 py-6 text-center text-sm text-muted-foreground">
            No entries recorded. Absence of entries is not evidence that none exist — confirm and document a NIL statement if applicable.
          </p>
        </Block>
      ) : null}
      {records.map((record, index) => (
        <Block
          key={index}
          title={record.name?.trim() || `${title.replace(/s$/, '')} ${index + 1}`}
          aside={
            <Button variant="ghost" size="icon-sm" aria-label={`Remove entry ${index + 1}`} onClick={() => setRecords((all) => all.filter((_, i) => i !== index))}>
              <Trash2 />
            </Button>
          }
        >
          <div className="grid gap-4 sm:grid-cols-2">
            {fields.map((f) => {
              const id = `${title}-${index}-${f.key}`
              return (
                <div key={f.key} className={cn('flex flex-col gap-1.5', f.long && 'sm:col-span-2')}>
                  <Label htmlFor={id}>{f.label}</Label>
                  {f.options ? (
                    <SimpleSelect
                      id={id}
                      value={record[f.key] ?? ''}
                      onValueChange={(v) => update(index, f.key, v)}
                      options={f.options.map((o) => ({ value: o, label: o }))}
                      placeholder="Not provided"
                      label={f.label}
                      className="w-full"
                    />
                  ) : f.long ? (
                    <Textarea id={id} rows={3} value={record[f.key] ?? ''} onChange={(e) => update(index, f.key, e.target.value)} />
                  ) : (
                    <Input id={id} type={f.type ?? 'text'} value={record[f.key] ?? ''} onChange={(e) => update(index, f.key, e.target.value)} />
                  )}
                </div>
              )
            })}
          </div>
        </Block>
      ))}
      <Button variant="outline" className="self-start" onClick={() => setRecords((r) => [...r, {}])}>
        <Plus data-icon="inline-start" /> {addLabel}
      </Button>
    </div>
  )
}
