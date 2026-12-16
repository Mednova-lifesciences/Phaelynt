import type { TemplateSection } from '@/lib/types'

/**
 * Initial PSUR structure based on the supplied NAFDAC PSUR template.
 * Every node must remain present in the editor navigation, even when a report holds no content for it.
 */
export const PSUR_TEMPLATE: TemplateSection[] = [
  {
    id: 'cover',
    number: null,
    title: 'Cover Page',
    kind: 'cover',
    group: 'preliminary',
    guidance:
      'Identifying information for the product, reporting interval and responsible pharmacovigilance personnel. Signature and date must be applied by the responsible person, not generated.',
  },
  {
    id: 'executive-summary',
    number: null,
    title: 'Executive Summary',
    kind: 'executive-summary',
    group: 'preliminary',
    guidance:
      'Concise summary of the PSUR. Template NIL placeholders must not be carried over as verified statements; each item requires a confirmed data state.',
    topics: [
      'Marketing authorisation information',
      'Clinical trials exposure',
      'Post-marketing exposure',
      'Reference Safety Information (RSI)',
      'Safety actions',
      'Safety signals',
    ],
  },
  {
    id: 'preliminary-lists',
    number: null,
    title: 'Preliminary Lists',
    kind: 'group',
    group: 'preliminary',
    guidance: 'Document navigation lists generated from the report structure and content.',
    children: [
      { id: 'toc', number: null, title: 'Table of Contents', kind: 'list', group: 'preliminary', guidance: 'Generated from the section structure of this report.' },
      { id: 'list-tables', number: null, title: 'List of Tables', kind: 'list', group: 'preliminary', guidance: 'Generated from tables inserted in report sections.' },
      { id: 'list-figures', number: null, title: 'List of Figures', kind: 'list', group: 'preliminary', guidance: 'Generated from figures inserted in report sections.' },
      { id: 'list-appendices', number: null, title: 'List of Appendices', kind: 'list', group: 'preliminary', guidance: 'Appendices attached to this report.' },
      { id: 'list-abbreviations', number: null, title: 'List of Abbreviations', kind: 'list', group: 'preliminary', guidance: 'Abbreviations used throughout the report, with definitions.' },
    ],
  },
  {
    id: 's1',
    number: '1',
    title: 'Introduction',
    kind: 'narrative',
    group: 'main',
    guidance:
      'State the reporting interval, the product(s) covered, the scope of the report and any relationship to previous PSURs.',
  },
  {
    id: 's2',
    number: '2',
    title: 'Worldwide Marketing Approval Status',
    kind: 'approval-status',
    group: 'main',
    guidance: 'Summarise the marketing authorisation status of the product in each country, including dates of approval and any withdrawals.',
  },
  {
    id: 's3',
    number: '3',
    title: 'Actions Taken in the Reporting Interval for Safety Reasons',
    kind: 'narrative',
    group: 'main',
    guidance:
      'Describe significant actions related to safety taken during the interval by the MAH, sponsors, regulators or ethics committees. Absence of actions must be confirmed, not assumed.',
  },
  {
    id: 's4',
    number: '4',
    title: 'Changes to Reference Safety Information',
    kind: 'narrative',
    group: 'main',
    guidance: 'List significant changes made to the reference safety information within the reporting interval.',
  },
  {
    id: 's5',
    number: '5',
    title: 'Estimated Exposure and Use Patterns',
    kind: 'group',
    group: 'main',
    guidance: 'Estimates of the size and nature of the population exposed to the product.',
    children: [
      {
        id: 's5-1',
        number: '5.1',
        title: 'Cumulative Subject Exposure in Clinical Trials',
        kind: 'exposure',
        group: 'main',
        guidance: 'Cumulative number of subjects exposed in ongoing and completed clinical trials, by treatment group where available.',
      },
      {
        id: 's5-2',
        number: '5.2',
        title: 'Cumulative and Interval Patient Exposure from Marketing Experience',
        kind: 'exposure',
        group: 'main',
        guidance: 'Interval and cumulative estimates of patient exposure from post-marketing data. The estimation method must be stated.',
      },
    ],
  },
  {
    id: 's6',
    number: '6',
    title: 'Data in Summary Tabulations',
    kind: 'group',
    group: 'main',
    guidance: 'Summary tabulations of adverse events/reactions from clinical trials and post-marketing sources.',
    children: [
      { id: 's6-1', number: '6.1', title: 'Reference Information', kind: 'narrative', group: 'main', guidance: 'Specify the version of the coding dictionary (e.g. MedDRA) used for the tabulations.' },
      {
        id: 's6-2',
        number: '6.2',
        title: 'Cumulative Summary Tabulations of Serious Adverse Events from Clinical Trials',
        kind: 'tabulation',
        group: 'main',
        guidance: 'Tabulate serious adverse events by System Organ Class and treatment arm. Totals must be traceable to source line listings.',
      },
      {
        id: 's6-3',
        number: '6.3',
        title: 'Cumulative and Interval Summary Tabulations from Post-Marketing Data Sources',
        kind: 'tabulation',
        group: 'main',
        guidance: 'Tabulate adverse reactions from spontaneous and other post-marketing sources, interval and cumulative.',
      },
    ],
  },
  {
    id: 's7',
    number: '7',
    title: 'Summaries of Significant Safety Findings from Clinical Trials During the Reporting Interval',
    kind: 'narrative',
    group: 'main',
    guidance: 'Summarise clinically important safety findings from clinical trials during the interval.',
    topics: ['Completed clinical trials', 'Ongoing clinical trials', 'Long-term follow-up', 'Other therapeutic use', 'Fixed combinations'],
  },
  {
    id: 's8',
    number: '8',
    title: 'Findings from Non-Interventional Studies',
    kind: 'narrative',
    group: 'main',
    guidance: 'Summarise relevant safety information from non-interventional studies.',
    topics: ['Company-sponsored studies', 'Other studies'],
  },
  {
    id: 's9',
    number: '9',
    title: 'Information from Other Clinical Trials and Sources',
    kind: 'narrative',
    group: 'main',
    guidance: 'Summarise information from other clinical trials and sources, including medication errors.',
    topics: ['Other clinical trials', 'Medication errors'],
  },
  { id: 's10', number: '10', title: 'Non-Clinical Data', kind: 'narrative', group: 'main', guidance: 'Summarise major safety findings from non-clinical studies during the interval.' },
  { id: 's11', number: '11', title: 'Literature', kind: 'narrative', group: 'main', guidance: 'Summarise new and significant safety findings published in peer-reviewed literature. Each statement must link to a reference in Section 20.' },
  { id: 's12', number: '12', title: 'Other Periodic Reports', kind: 'narrative', group: 'main', guidance: 'Summarise findings from other periodic reports prepared during the interval, where applicable.' },
  { id: 's13', number: '13', title: 'Lack of Efficacy in Controlled Clinical Trials', kind: 'narrative', group: 'main', guidance: 'Summarise data indicating lack of efficacy that might reflect a significant risk to the treated population.' },
  { id: 's14', number: '14', title: 'Late-Breaking Information', kind: 'narrative', group: 'main', guidance: 'Summarise important safety information received after the data lock point but during report preparation.' },
  {
    id: 's15',
    number: '15',
    title: 'Overview of Signals: New, Ongoing or Closed',
    kind: 'signals',
    group: 'main',
    guidance: 'Provide an overview of signals that were new, ongoing or closed during the reporting interval.',
  },
  {
    id: 's16',
    number: '16',
    title: 'Signal and Risk Evaluation',
    kind: 'group',
    group: 'main',
    guidance: 'Evaluation of signals and risks, and characterisation of important risks.',
    children: [
      { id: 's16-1', number: '16.1', title: 'Summary of Safety Concerns', kind: 'risks', group: 'main', guidance: 'Summarise important identified risks, important potential risks and missing information at the beginning of the reporting interval.' },
      {
        id: 's16-2',
        number: '16.2',
        title: 'Signal Evaluation',
        kind: 'group',
        group: 'main',
        guidance: 'Evaluation of signals closed or ongoing during the reporting interval.',
        children: [
          { id: 's16-2-1', number: '16.2.1', title: 'Closed Signals', kind: 'signals', group: 'main', guidance: 'Signals closed during the interval, with evaluation outcome and rationale.' },
          { id: 's16-2-2', number: '16.2.2', title: 'Ongoing Signals and Plans for Further Evaluation', kind: 'signals', group: 'main', guidance: 'Signals still under evaluation, with plan and timelines.' },
        ],
      },
      {
        id: 's16-3',
        number: '16.3',
        title: 'Evaluation of Risks and New Information',
        kind: 'group',
        group: 'main',
        guidance: 'Critical appraisal of new information on risks.',
        children: [
          { id: 's16-3-1', number: '16.3.1', title: 'Newly Identified or Updated Information on Important Identified Risks', kind: 'risks', group: 'main', guidance: 'New information relevant to important identified risks.' },
          { id: 's16-3-2', number: '16.3.2', title: 'Newly Identified or Updated Information on Important Potential Risks', kind: 'risks', group: 'main', guidance: 'New information relevant to important potential risks.' },
          { id: 's16-3-3', number: '16.3.3', title: 'Other Risks', kind: 'narrative', group: 'main', guidance: 'New information on other risks not categorised as important.' },
          { id: 's16-3-4', number: '16.3.4', title: 'Special Situations', kind: 'narrative', group: 'main', guidance: 'E.g. overdose, misuse, use in pregnancy and lactation, off-label use.' },
          { id: 's16-3-5', number: '16.3.5', title: 'Special Patient Populations', kind: 'narrative', group: 'main', guidance: 'E.g. paediatric, elderly, renal or hepatic impairment populations.' },
        ],
      },
      {
        id: 's16-4',
        number: '16.4',
        title: 'Risk Characterisation',
        kind: 'group',
        group: 'main',
        guidance: 'Characterisation of important identified and potential risks and missing information.',
        children: [
          { id: 's16-4-1', number: '16.4.1', title: 'Important Identified and Potential Risks', kind: 'risks', group: 'main', guidance: 'Characterise frequency, severity, reversibility and impact of important risks.' },
          { id: 's16-4-1-1', number: '16.4.1.1', title: 'Cumulative Evaluation of Important Identified Risks', kind: 'risks', group: 'main', guidance: 'Cumulative evaluation of each important identified risk.' },
          { id: 's16-4-1-2', number: '16.4.1.2', title: 'Cumulative Evaluation of Important Potential Risks', kind: 'risks', group: 'main', guidance: 'Cumulative evaluation of each important potential risk.' },
          { id: 's16-4-2', number: '16.4.2', title: 'Missing Information', kind: 'risks', group: 'main', guidance: 'Characterise each area of missing information.' },
        ],
      },
      { id: 's16-5', number: '16.5', title: 'Effectiveness of Risk Minimisation Activities', kind: 'narrative', group: 'main', guidance: 'Evaluate the effectiveness of routine and additional risk minimisation measures.' },
    ],
  },
  {
    id: 's17',
    number: '17',
    title: 'Benefit Evaluation',
    kind: 'narrative',
    group: 'main',
    guidance: 'Summarise baseline and new benefit information for approved indications.',
    topics: ['Baseline benefit information', 'Newly identified benefit information', 'Benefit characterisation'],
  },
  {
    id: 's18',
    number: '18',
    title: 'Integrated Benefit-Risk Analysis for Approved Indications',
    kind: 'benefit-risk',
    group: 'main',
    guidance: 'Integrated analysis of benefits and risks for each approved indication. This conclusion must be authored and reviewed by qualified personnel.',
    topics: ['Context', 'Benefits', 'Risks', 'Overall benefit-risk analysis'],
  },
  { id: 's19', number: '19', title: 'Conclusion and Actions', kind: 'narrative', group: 'main', guidance: 'Conclusions on the benefit-risk balance and any proposed actions.' },
  { id: 's20', number: '20', title: 'References', kind: 'references', group: 'main', guidance: 'Numbered list of all references cited in the report, associated with source documents.' },
]

export function flattenTemplate(nodes: TemplateSection[] = PSUR_TEMPLATE, depth = 0): Array<TemplateSection & { depth: number }> {
  return nodes.flatMap((node) => [{ ...node, depth }, ...(node.children ? flattenTemplate(node.children, depth + 1) : [])])
}

/** Sections that hold editable content (group nodes are containers only). */
export const EDITABLE_SECTIONS = flattenTemplate().filter((section) => section.kind !== 'group')

export function findSection(id: string) {
  return flattenTemplate().find((section) => section.id === id)
}

export function sectionLabel(section: Pick<TemplateSection, 'number' | 'title'>) {
  return section.number ? `${section.number}  ${section.title}` : section.title
}
