import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { isLocalDemoMode } from '@/lib/auth/demo'
import { requireUser } from '@/lib/auth/server'
import { AuthenticationRequiredError, SupabaseUnavailableError } from '@/lib/auth/errors'
import { acceptInvitation } from './actions'

const MESSAGES: Record<string, string> = {
  invalid: 'This invitation link is invalid.',
  'verify-email': 'Verify the invited email address before accepting this invitation.',
  expired: 'This invitation has expired. Ask the organization administrator to send a new one.',
  unavailable: 'The invitation could not be accepted. It may have been used, revoked, or the service may be unavailable.',
}

export default async function AcceptInvitationPage({ searchParams }: { searchParams: Promise<{ id?: string; result?: string }> }) {
  const params = await searchParams
  const demoMode = isLocalDemoMode()
  let signedIn = false
  let email = ''
  let serviceUnavailable = false
  if (!demoMode) {
    try {
      const context = await requireUser()
      signedIn = true
      email = context.user.email ?? ''
    } catch (error) {
      if (error instanceof AuthenticationRequiredError) {
        return (
          <main className="flex min-h-dvh items-center justify-center bg-background px-4 py-10">
            <section className="w-full max-w-md rounded-lg border bg-card p-6">
              <h1 className="text-xl font-semibold">Accept organization invitation</h1>
              <p className="mt-2 text-sm text-muted-foreground">Sign in with the verified email address that received this invitation.</p>
              <Button className="mt-5" render={<Link href="/login" />}>Sign in</Button>
            </section>
          </main>
        )
      }
      if (error instanceof SupabaseUnavailableError) serviceUnavailable = true
      else throw error
    }
  }

  return (
    <main className="flex min-h-dvh items-center justify-center bg-background px-4 py-10">
      <section className="w-full max-w-md rounded-lg border bg-card p-6">
        <p className="text-xs font-semibold tracking-wide text-teal uppercase">Phaelynt</p>
        <h1 className="mt-2 text-xl font-semibold text-foreground">Accept organization invitation</h1>
        {demoMode ? <p className="mt-3 rounded-md bg-amber-100 p-3 text-sm text-amber-950">DEMO MODE · Invitations are unavailable and no membership is created.</p> : null}
        {serviceUnavailable ? <p role="alert" className="mt-3 text-sm text-destructive">Authentication service is unavailable. No invitation was accepted.</p> : null}
        {signedIn ? <p className="mt-3 text-sm text-muted-foreground">Signed in as {email}. The invitation must match this verified email.</p> : null}
        {params.result ? <p role="alert" className="mt-3 text-sm text-destructive">{MESSAGES[params.result] ?? 'Invitation processing failed.'}</p> : null}
        {signedIn && !serviceUnavailable && params.id ? (
          <form action={acceptInvitation} className="mt-5">
            <input type="hidden" name="invitationId" value={params.id} />
            <Button type="submit">Accept invitation</Button>
          </form>
        ) : null}
        <Button className="mt-4" variant="outline" render={<Link href="/login" />}>Return to sign in</Button>
      </section>
    </main>
  )
}
