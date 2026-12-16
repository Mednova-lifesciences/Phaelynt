import type { Metadata } from 'next'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { isLocalDemoMode } from '@/lib/auth/demo'
import { getSupabasePublicConfig } from '@/lib/supabase/env'
import { sendLoginLink } from './actions'

export const metadata: Metadata = { title: 'Sign in' }
export const dynamic = 'force-dynamic'

const ERROR_MESSAGES: Record<string, string> = {
  'invalid-email': 'Enter a valid email address.',
  'not-configured': 'Authentication is not configured for this deployment.',
  'send-failed': 'The sign-in email could not be sent. Check the email provider configuration and try again.',
  unavailable: 'Authentication is temporarily unavailable. Try again later.',
  callback: 'The sign-in link is invalid or has expired. Request a new link.',
}

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ error?: string; sent?: string }> }) {
  const params = await searchParams
  const demoMode = isLocalDemoMode()
  let configured = false
  try {
    configured = Boolean(getSupabasePublicConfig())
  } catch {
    configured = false
  }

  return (
    <main className="flex min-h-dvh items-center justify-center bg-background px-4 py-10">
      <section className="w-full max-w-md rounded-lg border bg-card p-6 shadow-sm">
        <p className="text-xs font-semibold tracking-wide text-teal uppercase">Phaelynt</p>
        <h1 className="mt-2 text-2xl font-semibold text-foreground">Sign in</h1>
        <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
          Use your invited organization account. New public accounts cannot create or join an organization.
        </p>

        {demoMode ? (
          <div className="mt-5 rounded-md border border-amber-400 bg-amber-50 p-4 text-sm text-amber-950">
            <p className="font-semibold">DEMO MODE · Not signed in</p>
            <p className="mt-1">Illustrative data only. No account or authentication is being used.</p>
            <Button className="mt-4" render={<Link href="/dashboard" />}>Open demo workspace</Button>
          </div>
        ) : configured ? (
          <form action={sendLoginLink} className="mt-6 flex flex-col gap-4">
            <div className="flex flex-col gap-1.5">
              <label htmlFor="email" className="text-sm font-medium text-foreground">Work email</label>
              <Input id="email" name="email" type="email" autoComplete="email" required maxLength={254} />
            </div>
            <Button type="submit">Email me a sign-in link</Button>
          </form>
        ) : (
          <p role="status" className="mt-5 rounded-md border bg-secondary/60 p-3 text-sm text-muted-foreground">
            Authentication is not configured. For local UI work, enable the development-only demo mode explicitly.
          </p>
        )}

        {params.sent ? <p role="status" className="mt-4 text-sm text-success">If the address belongs to an invited account, a sign-in link has been sent.</p> : null}
        {params.error ? <p role="alert" className="mt-4 text-sm text-destructive">{ERROR_MESSAGES[params.error] ?? 'Sign-in failed.'}</p> : null}
      </section>
    </main>
  )
}
