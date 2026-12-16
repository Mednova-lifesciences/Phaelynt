import {
  Boxes,
  ClipboardCheck,
  FileStack,
  FolderOpen,
  LayoutGrid,
  LifeBuoy,
  ScrollText,
  Settings,
  Users,
  type LucideIcon,
} from 'lucide-react'
import { getReport } from '@/lib/mock-data/reports'
import { getProduct } from '@/lib/mock-data/people-products'

export interface NavItem {
  label: string
  href: string
  icon: LucideIcon
}

export interface NavGroup {
  label: string
  items: NavItem[]
}

export const NAV_GROUPS: NavGroup[] = [
  {
    label: 'Workspace',
    items: [
      { label: 'Overview', href: '/dashboard', icon: LayoutGrid },
      { label: 'PSUR Reports', href: '/psur', icon: FileStack },
      { label: 'Review Queue', href: '/reviews', icon: ClipboardCheck },
    ],
  },
  {
    label: 'Data & Evidence',
    items: [
      { label: 'Source Library', href: '/sources', icon: FolderOpen },
      { label: 'Products', href: '/products', icon: Boxes },
    ],
  },
  {
    label: 'Governance',
    items: [
      { label: 'Audit Trail', href: '/audit', icon: ScrollText },
      { label: 'Team & Access', href: '/team', icon: Users },
    ],
  },
  {
    label: 'System',
    items: [
      { label: 'Settings', href: '/settings', icon: Settings },
      { label: 'Help & Support', href: '/help', icon: LifeBuoy },
    ],
  },
]

const SEGMENT_LABELS: Record<string, string> = {
  dashboard: 'Overview',
  psur: 'PSUR Reports',
  new: 'Create PSUR',
  reviews: 'Review Queue',
  sources: 'Source Library',
  products: 'Products',
  audit: 'Audit Trail',
  team: 'Team & Access',
  settings: 'Settings',
  help: 'Help & Support',
}

export function buildBreadcrumbs(pathname: string) {
  const segments = pathname.split('/').filter(Boolean)
  return segments.map((segment, index) => {
    const href = '/' + segments.slice(0, index + 1).join('/')
    const parent = segments[index - 1]
    let label = SEGMENT_LABELS[segment] ?? segment
    if (parent === 'psur' && segment !== 'new') label = getReport(segment)?.title ?? 'Report'
    if (parent === 'products') label = getProduct(segment)?.name ?? 'Product'
    return { href, label }
  })
}

export function isActive(pathname: string, href: string) {
  return pathname === href || pathname.startsWith(href + '/')
}
