import type { Product, Role, TeamMember } from '@/lib/types'

/** Illustrative sample workspace data. Not real people, products or regulatory records. */

export const CURRENT_USER_ID = 'u1'

export const TEAM: TeamMember[] = [
  { id: 'u1', name: 'Adaeze Okafor', email: 'a.okafor@sample-pharma.example', role: 'regulatory-manager', status: 'active', lastActive: '2026-12-16T08:42:00Z', initials: 'AO', title: 'Regulatory Affairs Manager' },
  { id: 'u2', name: 'Tunde Bakare', email: 't.bakare@sample-pharma.example', role: 'author', status: 'active', lastActive: '2026-12-16T07:55:00Z', initials: 'TB', title: 'Pharmacovigilance Scientist' },
  { id: 'u3', name: 'Ifeoma Nwosu', email: 'i.nwosu@sample-pharma.example', role: 'reviewer', status: 'active', lastActive: '2026-12-15T16:20:00Z', initials: 'IN', title: 'QPPV' },
  { id: 'u4', name: 'Daniel Mensah', email: 'd.mensah@sample-pharma.example', role: 'author', status: 'active', lastActive: '2026-12-15T13:05:00Z', initials: 'DM', title: 'Safety Medical Writer' },
  { id: 'u5', name: 'Halima Yusuf', email: 'h.yusuf@sample-pharma.example', role: 'reviewer', status: 'active', lastActive: '2026-12-14T10:11:00Z', initials: 'HY', title: 'Deputy QPPV' },
  { id: 'u6', name: 'Samuel Adeyemi', email: 's.adeyemi@sample-pharma.example', role: 'administrator', status: 'active', lastActive: '2026-12-12T09:30:00Z', initials: 'SA', title: 'Systems Administrator' },
  { id: 'u7', name: 'Grace Eze', email: 'g.eze@sample-pharma.example', role: 'viewer', status: 'active', lastActive: '2026-12-09T14:48:00Z', initials: 'GE', title: 'Quality Assurance' },
  { id: 'u8', name: 'Kelechi Obi', email: 'k.obi@sample-pharma.example', role: 'author', status: 'invited', lastActive: null, initials: 'KO', title: 'Regulatory Associate' },
  { id: 'u9', name: 'Musa Ibrahim', email: 'm.ibrahim@sample-pharma.example', role: 'author', status: 'deactivated', lastActive: '2026-08-02T11:00:00Z', initials: 'MI', title: 'Former Safety Writer' },
]

export const ROLE_META: Record<Role, { label: string; description: string; permissions: string[] }> = {
  administrator: {
    label: 'Administrator',
    description: 'Manages workspace configuration, users and access. Does not approve report content by default.',
    permissions: ['Manage users and roles', 'Configure organisation settings', 'View all reports', 'Export audit trail'],
  },
  'regulatory-manager': {
    label: 'Regulatory Manager',
    description: 'Oversees PSUR planning, assignment and final report sign-off.',
    permissions: ['Create and assign reports', 'Approve reports', 'Request changes', 'Export reports'],
  },
  author: {
    label: 'Author',
    description: 'Drafts report sections, links evidence and requests review.',
    permissions: ['Edit assigned sections', 'Upload source documents', 'Link evidence', 'Request review'],
  },
  reviewer: {
    label: 'Reviewer',
    description: 'Reviews sections, verifies evidence and calculations, and records review decisions.',
    permissions: ['Comment on sections', 'Verify evidence', 'Approve sections', 'Request changes'],
  },
  viewer: {
    label: 'Read-only Viewer',
    description: 'Can view reports and documents without making changes.',
    permissions: ['View reports', 'View source documents'],
  },
}

export function getMember(id: string | null | undefined) {
  return TEAM.find((member) => member.id === id) ?? null
}

export const PRODUCTS: Product[] = [
  {
    id: 'p1',
    name: 'Avelorin 500 mg film-coated tablets',
    activeSubstance: 'Avelorin (sample substance)',
    atcCode: 'Sample-ATC-01',
    dosageForm: 'Film-coated tablet',
    strength: '500 mg',
    indications: ['Sample indication A', 'Sample indication B'],
    marketingAuthorisationHolder: 'Sample Pharmaceuticals Nigeria Ltd',
    authorisationCountries: ['Nigeria', 'Ghana', 'Kenya'],
    firstAuthorisationDate: '2019-03-14',
    internationalBirthDate: '2017-09-01',
    marketingAuthorisationNumber: 'SAMPLE-MA-0001',
  },
  {
    id: 'p2',
    name: 'Corvexan 10 mg tablets',
    activeSubstance: 'Corvexan (sample substance)',
    atcCode: 'Sample-ATC-02',
    dosageForm: 'Tablet',
    strength: '10 mg',
    indications: ['Sample indication C'],
    marketingAuthorisationHolder: 'Sample Pharmaceuticals Nigeria Ltd',
    authorisationCountries: ['Nigeria', 'Ghana'],
    firstAuthorisationDate: '2021-06-02',
    internationalBirthDate: '2020-11-18',
    marketingAuthorisationNumber: 'SAMPLE-MA-0002',
  },
  {
    id: 'p3',
    name: 'Nephradil 2 mg/mL oral suspension',
    activeSubstance: 'Nephradil (sample substance)',
    atcCode: null,
    dosageForm: 'Oral suspension',
    strength: '2 mg/mL',
    indications: ['Sample indication D'],
    marketingAuthorisationHolder: 'Sample Pharmaceuticals Nigeria Ltd',
    authorisationCountries: ['Nigeria'],
    firstAuthorisationDate: '2022-01-20',
    internationalBirthDate: null,
    marketingAuthorisationNumber: null,
  },
  {
    id: 'p4',
    name: 'Tilvaren 40 mg/mL solution for injection',
    activeSubstance: 'Tilvaren (sample substance)',
    atcCode: 'Sample-ATC-04',
    dosageForm: 'Solution for injection',
    strength: '40 mg/mL',
    indications: ['Sample indication E', 'Sample indication F'],
    marketingAuthorisationHolder: 'Sample Biologics West Africa Ltd',
    authorisationCountries: ['Nigeria', 'Ghana', 'Senegal', "Côte d'Ivoire"],
    firstAuthorisationDate: '2018-10-05',
    internationalBirthDate: '2016-04-22',
    marketingAuthorisationNumber: 'SAMPLE-MA-0004',
  },
  {
    id: 'p5',
    name: 'Myrexol 250 mg capsules',
    activeSubstance: 'Myrexol (sample substance)',
    atcCode: 'Sample-ATC-05',
    dosageForm: 'Hard capsule',
    strength: '250 mg',
    indications: ['Sample indication G'],
    marketingAuthorisationHolder: 'Sample Pharmaceuticals Nigeria Ltd',
    authorisationCountries: ['Nigeria', 'Kenya'],
    firstAuthorisationDate: '2020-02-11',
    internationalBirthDate: '2019-07-30',
    marketingAuthorisationNumber: 'SAMPLE-MA-0005',
  },
]

export function getProduct(id: string | null | undefined) {
  return PRODUCTS.find((product) => product.id === id) ?? null
}
