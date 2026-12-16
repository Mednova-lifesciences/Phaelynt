'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { ChevronsLeft, ChevronsRight } from 'lucide-react'
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip'
import { cn } from '@/lib/utils'
import { NAV_GROUPS, isActive } from '@/lib/navigation'
import { CURRENT_USER_ID, ROLE_META, getMember } from '@/lib/mock-data/people-products'
import { PhaelyntMark } from './phaelynt-mark'

export function SidebarContent({ collapsed = false, onNavigate }: { collapsed?: boolean; onNavigate?: () => void }) {
  const pathname = usePathname()
  const user = getMember(CURRENT_USER_ID)

  return (
    <div className="flex h-full flex-col">
      <div className={cn('flex h-14 shrink-0 items-center gap-2.5 border-b px-4', collapsed && 'justify-center px-0')}>
        <PhaelyntMark className="size-7 shrink-0" />
        {!collapsed ? (
          <div className="flex min-w-0 flex-col leading-tight">
            <span className="text-[15px] font-semibold tracking-tight text-foreground">Phaelynt</span>
            <span className="truncate text-[11px] text-muted-foreground">Regulatory Safety Workspace</span>
          </div>
        ) : null}
      </div>

      <nav aria-label="Main" className="flex flex-1 flex-col gap-4 overflow-y-auto px-2.5 py-4">
        {NAV_GROUPS.map((group, groupIndex) => (
          <div key={group.label} className={cn('flex flex-col gap-0.5', groupIndex > 0 && 'border-t pt-4')}>
            {collapsed ? (
              <span className="sr-only">{group.label}</span>
            ) : (
              <span className="px-2.5 pb-1.5 text-[11px] font-medium tracking-wider text-muted-foreground uppercase">{group.label}</span>
            )}
            {group.items.map((item) => {
              const active = isActive(pathname, item.href)
              const Icon = item.icon
              const link = (
                <Link
                  href={item.href}
                  onClick={onNavigate}
                  aria-current={active ? 'page' : undefined}
                  className={cn(
                    'flex h-8 items-center gap-2.5 rounded-md px-2.5 text-sm transition-colors',
                    collapsed && 'justify-center px-0',
                    active
                      ? 'bg-primary font-medium text-primary-foreground'
                      : 'text-muted-foreground hover:bg-secondary hover:text-foreground',
                  )}
                >
                  <Icon className="size-4 shrink-0" aria-hidden />
                  {collapsed ? <span className="sr-only">{item.label}</span> : <span className="truncate">{item.label}</span>}
                </Link>
              )
              if (!collapsed) return <div key={item.href}>{link}</div>
              return (
                <Tooltip key={item.href}>
                  <TooltipTrigger render={link} />
                  <TooltipContent side="right">{item.label}</TooltipContent>
                </Tooltip>
              )
            })}
          </div>
        ))}
      </nav>

      {user ? (
        <div className={cn('flex shrink-0 items-center gap-2.5 border-t p-3', collapsed && 'justify-center')}>
          <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-primary text-xs font-semibold text-primary-foreground">
            {user.initials}
          </span>
          {!collapsed ? (
            <div className="flex min-w-0 flex-col leading-tight">
              <span className="truncate text-sm font-medium text-foreground">{user.name}</span>
              <span className="truncate text-xs text-muted-foreground">{ROLE_META[user.role].label}</span>
            </div>
          ) : null}
        </div>
      ) : null}
    </div>
  )
}

export function AppSidebar({ collapsed, onToggle }: { collapsed: boolean; onToggle: () => void }) {
  return (
    <aside
      className={cn(
        'relative hidden shrink-0 border-r bg-sidebar transition-[width] duration-200 lg:block',
        collapsed ? 'w-16' : 'w-60',
      )}
    >
      <SidebarContent collapsed={collapsed} />
      <button
        type="button"
        onClick={onToggle}
        aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
        aria-expanded={!collapsed}
        className="absolute top-4 -right-3 z-10 flex size-6 items-center justify-center rounded-full border bg-card text-muted-foreground shadow-xs hover:text-foreground"
      >
        {collapsed ? <ChevronsRight className="size-3.5" /> : <ChevronsLeft className="size-3.5" />}
      </button>
    </aside>
  )
}
