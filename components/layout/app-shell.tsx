'use client'

import { useState } from 'react'
import { Sheet, SheetContent, SheetTitle } from '@/components/ui/sheet'
import { TooltipProvider } from '@/components/ui/tooltip'
import { AppHeader } from './app-header'
import { AppSidebar, SidebarContent } from './app-sidebar'

export function AppShell({ children, demoMode = false }: { children: React.ReactNode; demoMode?: boolean }) {
  const [collapsed, setCollapsed] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)

  return (
    <TooltipProvider>
      <div className="flex h-dvh overflow-hidden bg-background">
        <AppSidebar collapsed={collapsed} onToggle={() => setCollapsed((value) => !value)} />
        <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
          <SheetContent side="left" className="w-64 gap-0 p-0" showCloseButton={false}>
            <SheetTitle className="sr-only">Navigation</SheetTitle>
            <SidebarContent onNavigate={() => setMobileOpen(false)} />
          </SheetContent>
        </Sheet>
        <div className="flex min-w-0 flex-1 flex-col">
          {demoMode ? (
            <div role="status" className="flex min-h-9 items-center justify-center gap-2 bg-amber-100 px-3 text-center text-xs font-semibold text-amber-950">
              <span>DEMO MODE</span>
              <span className="font-normal">Illustrative data only · Not signed in · No changes are persisted</span>
            </div>
          ) : null}
          <AppHeader onOpenMobileNav={() => setMobileOpen(true)} />
          <main id="main" className="min-h-0 flex-1 overflow-y-auto">
            {children}
          </main>
        </div>
      </div>
    </TooltipProvider>
  )
}
