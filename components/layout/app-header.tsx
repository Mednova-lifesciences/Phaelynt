'use client'

import Link from 'next/link'
import { useRouter, usePathname } from 'next/navigation'
import { Fragment, useState } from 'react'
import { Bell, CircleHelp, LogOut, Menu, Search, Settings, UserRound } from 'lucide-react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from '@/components/ui/breadcrumb'
import { buildBreadcrumbs } from '@/lib/navigation'
import { CURRENT_USER_ID, getMember } from '@/lib/mock-data/people-products'

const NOTIFICATIONS = [
  { id: 'n1', title: 'Changes requested on Section 3', meta: 'Avelorin PSUR — Interval 9 · Ifeoma Nwosu', href: '/psur/psur-2026-014?section=s3' },
  { id: 'n2', title: 'Review requested: 4 sections', meta: 'Corvexan PSUR — Interval 4 · Daniel Mensah', href: '/reviews' },
  { id: 'n3', title: 'Document processing failed', meta: 'Literature_Search_Q2.pdf', href: '/sources' },
]

export function AppHeader({ onOpenMobileNav }: { onOpenMobileNav: () => void }) {
  const pathname = usePathname()
  const router = useRouter()
  const crumbs = buildBreadcrumbs(pathname)
  const user = getMember(CURRENT_USER_ID)
  const [query, setQuery] = useState('')

  return (
    <header className="flex h-14 shrink-0 items-center gap-3 border-b bg-card px-4 lg:px-6">
      <Button variant="ghost" size="icon" className="lg:hidden" onClick={onOpenMobileNav} aria-label="Open navigation">
        <Menu />
      </Button>

      <Breadcrumb className="min-w-0 flex-1">
        <BreadcrumbList className="flex-nowrap">
          <BreadcrumbItem className="hidden sm:inline-flex">
            <BreadcrumbLink render={<Link href="/dashboard" />}>Phaelynt</BreadcrumbLink>
          </BreadcrumbItem>
          {crumbs.map((crumb, index) => {
            const last = index === crumbs.length - 1
            return (
              <Fragment key={crumb.href}>
                <BreadcrumbSeparator className={index === 0 ? 'hidden sm:inline-flex' : undefined} />
                <BreadcrumbItem className="min-w-0">
                  {last ? (
                    <BreadcrumbPage className="truncate font-medium">{crumb.label}</BreadcrumbPage>
                  ) : (
                    <BreadcrumbLink render={<Link href={crumb.href} />} className="truncate">
                      {crumb.label}
                    </BreadcrumbLink>
                  )}
                </BreadcrumbItem>
              </Fragment>
            )
          })}
        </BreadcrumbList>
      </Breadcrumb>

      <form
        role="search"
        className="relative hidden w-72 md:block"
        onSubmit={(event) => {
          event.preventDefault()
          if (query.trim()) router.push(`/psur?q=${encodeURIComponent(query.trim())}`)
        }}
      >
        <Search className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden />
        <input
          type="search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Search reports and products"
          aria-label="Search reports and products"
          className="h-8 w-full rounded-md border border-input bg-background pr-12 pl-8 text-sm outline-none placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/30"
        />
        <kbd className="pointer-events-none absolute top-1/2 right-2 -translate-y-1/2 rounded border bg-card px-1.5 font-mono text-[10px] text-muted-foreground">
          Enter
        </kbd>
      </form>

      <div className="flex items-center gap-1">
        <DropdownMenu>
          <DropdownMenuTrigger render={<Button variant="ghost" size="icon" aria-label="Notifications, 3 unread" className="relative" />}>
            <Bell />
            <span aria-hidden className="absolute top-1.5 right-1.5 size-1.5 rounded-full bg-teal" />
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-80">
            <DropdownMenuGroup>
              <DropdownMenuLabel>Notifications</DropdownMenuLabel>
            </DropdownMenuGroup>
            <DropdownMenuSeparator />
            {NOTIFICATIONS.map((notification) => (
              <DropdownMenuItem key={notification.id} onClick={() => router.push(notification.href)} className="flex-col items-start gap-0.5 py-2">
                <span className="text-sm font-medium text-foreground">{notification.title}</span>
                <span className="text-xs text-muted-foreground">{notification.meta}</span>
              </DropdownMenuItem>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>

        <Button variant="ghost" size="icon" aria-label="Help and support" render={<Link href="/help" />}>
          <CircleHelp />
        </Button>

        {user ? (
          <DropdownMenu>
            <DropdownMenuTrigger
              render={
                <button
                  type="button"
                  aria-label="Account menu"
                  className="ml-1 flex size-8 items-center justify-center rounded-full bg-primary text-xs font-semibold text-primary-foreground outline-none focus-visible:ring-3 focus-visible:ring-ring/40"
                />
              }
            >
              {user.initials}
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-60">
              <DropdownMenuGroup>
                <DropdownMenuLabel className="flex flex-col gap-0.5">
                  <span className="text-sm font-medium text-foreground">{user.name}</span>
                  <span className="text-xs font-normal text-muted-foreground">{user.email}</span>
                </DropdownMenuLabel>
              </DropdownMenuGroup>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={() => router.push('/settings')}>
                <UserRound /> Profile & preferences
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => router.push('/settings')}>
                <Settings /> Settings
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={() => toast.info('Authentication is not connected in this prototype.')}>
                <LogOut /> Sign out
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        ) : null}
      </div>
    </header>
  )
}
