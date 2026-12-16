import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { signOut } from '@/app/login/actions'

export default async function AccessDeniedPage({ searchParams }: { searchParams: Promise<{ reason?: string }> }) {
  const { reason } = await searchParams
  const needsSelection = reason === 'select-organization'
  return (
    <main className="flex min-h-dvh items-center justify-center bg-background px-4 py-10">
      <section className="w-full max-w-lg rounded-lg border bg-card p-6">
        <h1 className="text-xl font-semibold text-foreground">{needsSelection ? 'Choose an organization' : 'Organization access required'}</h1>
        <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
          {needsSelection
            ? 'Your account belongs to more than one organization. Organization selection is not available until persistent workspace routing is implemented.'
            : 'Your authenticated account does not have an active Phaelynt organization membership. Membership is granted by an organization administrator through an invitation.'}
        </p>
        <div className="mt-5 flex flex-wrap gap-2">
          <Button variant="outline" render={<Link href="/login" />}>Return to sign in</Button>
          <form action={signOut}><Button type="submit" variant="ghost">Sign out</Button></form>
        </div>
      </section>
    </main>
  )
}
