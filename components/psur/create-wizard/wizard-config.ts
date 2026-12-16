export type FieldState = 'provided' | 'not-provided' | 'pending-verification' | 'not-applicable'

export interface WizardField {
  key: string
  label: string
  required?: boolean
  type?: 'text' | 'date' | 'textarea' | 'select' | 'email'
  options?: string[]
  placeholder?: string
  hint?: string
  /** Optional regulatory fields can be explicitly marked as pending or not applicable. */
  allowStates?: boolean
}

export interface WizardStep {
  id: string
  title: string
  description: string
  fields: WizardField[]
}

export const WIZARD_STEPS: WizardStep[] = [
  {
    id: 'product',
    title: 'Product information',
    description: 'Identify the medicinal product covered by this PSUR.',
    fields: [
      { key: 'productName', label: 'Product name', required: true, placeholder: 'Brand or proprietary name' },
      { key: 'activeSubstance', label: 'Active substance', required: true, placeholder: 'INN of the active substance(s)' },
      { key: 'atcCode', label: 'ATC code', placeholder: 'e.g. format A00AA00', allowStates: true },
      { key: 'dosageForm', label: 'Dosage form', required: true, placeholder: 'e.g. Film-coated tablet' },
      { key: 'strength', label: 'Strength', required: true, placeholder: 'e.g. 10 mg' },
      { key: 'indication', label: 'Therapeutic indication', required: true, type: 'textarea', placeholder: 'Approved indication(s) as stated in the authorisation' },
      { key: 'mah', label: 'Marketing authorisation holder', required: true },
    ],
  },
  {
    id: 'regulatory',
    title: 'Regulatory information',
    description: 'Authorisation details used on the cover page and in Section 2.',
    fields: [
      {
        key: 'procedure',
        label: 'Authorisation procedure in Nigeria',
        required: true,
        type: 'select',
        options: ['Full registration', 'Abridged registration', 'Reliance pathway', 'Emergency use authorisation', 'Other'],
      },
      { key: 'ibd', label: 'International Birth Date', type: 'date', allowStates: true, hint: 'Date of first marketing authorisation anywhere in the world.' },
      { key: 'nbd', label: 'Nigerian Birth Date / Date of First Authorisation', type: 'date', allowStates: true },
      { key: 'maNumber', label: 'Marketing authorisation number', allowStates: true, hint: 'NAFDAC registration number, where applicable.' },
      { key: 'countries', label: 'Countries in which the product is authorised', type: 'textarea', allowStates: true, placeholder: 'Separate countries with commas' },
    ],
  },
  {
    id: 'reporting',
    title: 'Reporting information',
    description: 'Define the data lock point and submission timeline.',
    fields: [
      { key: 'start', label: 'Reporting start date', required: true, type: 'date' },
      { key: 'end', label: 'Reporting end date (data lock point)', required: true, type: 'date' },
      { key: 'reportDate', label: 'Report date', type: 'date', allowStates: true },
      { key: 'dueDate', label: 'Submission due date', required: true, type: 'date' },
      { key: 'reportType', label: 'Report type', required: true, type: 'select', options: ['Periodic (scheduled)', 'Ad hoc (on request)', 'Renewal-linked'] },
      { key: 'previousPsur', label: 'Previous PSUR reference', allowStates: true, placeholder: 'Reference of the preceding PSUR, if any' },
    ],
  },
  {
    id: 'personnel',
    title: 'Responsible personnel',
    description: 'People accountable for this report. Signatures are applied later by the responsible person.',
    fields: [
      { key: 'author', label: 'Author name', required: true },
      { key: 'qppv', label: 'QPPV name', required: true },
      { key: 'qppvContact', label: 'QPPV contact details', required: true, type: 'textarea', placeholder: 'Address, telephone and email' },
      { key: 'deputy', label: 'Deputy QPPV name', allowStates: true },
      { key: 'deputyContact', label: 'Deputy QPPV contact details', type: 'textarea', allowStates: true },
      { key: 'company', label: 'Company name', required: true },
    ],
  },
]

export const REVIEW_STEP = { id: 'review', title: 'Review and create', description: 'Check every entry before creating the workspace.' }

export function validateStep(step: WizardStep, values: Record<string, string>) {
  const errors: Record<string, string> = {}
  for (const field of step.fields) {
    if (field.required && !values[field.key]?.trim()) errors[field.key] = `${field.label} is required.`
  }
  if (step.id === 'reporting' && values.start && values.end && values.end <= values.start) {
    errors.end = 'Reporting end date must be after the start date.'
  }
  if (step.id === 'reporting' && values.end && values.dueDate && values.dueDate < values.end) {
    errors.dueDate = 'Submission due date cannot be before the end of the reporting interval.'
  }
  return errors
}
