import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { signOut } from '@/app/login/actions'

export default async function ServiceUnavailablePage({ searchParams }: { searchParams: Promise<{ reason?: string }> }) {
  const { reason } = await searchParams
  const dataPending = reason === 'data-not-connected'

  return (
    <main className="flex min-h-dvh items-center justify-center bg-background px-4 py-10">
      <section className="w-full max-w-lg rounded-lg border bg-card p-6">
        <h1 className="text-xl font-semibold text-foreground">{dataPending ? 'Secure data workspace unavailable' : 'Service temporarily unavailable'}</h1>
        <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
          {dataPending
            ? 'Your account is authenticated, but persistent PSUR data access is not implemented yet. Mock report data is intentionally not shown to authenticated users.'
            : 'Phaelynt could not verify the authentication service. No private data was loaded. Please try again later.'}
        </p>
        <div className="mt-5 flex flex-wrap gap-2">
          <Button variant="outline" render={<Link href="/login" />}>Return to sign in</Button>
          <form action={signOut}><Button type="submit" variant="ghost">Sign out</Button></form>
        </div>
      </section>
    </main>
  )
}
