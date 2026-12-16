import { AppShell } from '@/components/layout/app-shell'
import { isLocalDemoMode } from '@/lib/auth/demo'
import { requireOrganizationMembership } from '@/lib/auth/server'
import { AuthenticationRequiredError, OrganizationAccessRequiredError, OrganizationSelectionRequiredError, SupabaseUnavailableError } from '@/lib/auth/errors'
import { redirect } from 'next/navigation'

export const dynamic = 'force-dynamic'

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  if (isLocalDemoMode()) return <AppShell demoMode>{children}</AppShell>

  try {
    await requireOrganizationMembership()
  } catch (error) {
    if (error instanceof AuthenticationRequiredError) redirect('/login')
    if (error instanceof OrganizationAccessRequiredError) redirect('/access-denied')
    if (error instanceof OrganizationSelectionRequiredError) redirect('/access-denied?reason=select-organization')
    if (error instanceof SupabaseUnavailableError) redirect('/service-unavailable')
    throw error
  }

  redirect('/service-unavailable?reason=data-not-connected')
}
