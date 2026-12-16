import type { Metadata } from 'next'
import { redirect } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { isLocalDemoMode } from '@/lib/auth/demo'
import { AuthenticationRequiredError, OrganizationAccessRequiredError, OrganizationSelectionRequiredError, SupabaseUnavailableError } from '@/lib/auth/errors'
import { requireOrganizationRole } from '@/lib/auth/server'
import { changeMemberRole, createInvitation, removeMember, resendInvitation, revokeInvitation } from './actions'
import { signOut } from '@/app/login/actions'

export const metadata: Metadata = { title: 'Team & Access' }

const RESULTS: Record<string, string> = {
  sent: 'Invitation email sent.',
  resent: 'Invitation email resent.',
  'delivery-failed': 'The invitation remains pending, but email delivery failed. Check the provider and retry.',
  revoked: 'Invitation revoked.',
  expired: 'Invitation had expired and is now marked expired.',
  invalid: 'Check the invitation details and try again.',
  'create-failed': 'Invitation could not be created. Check for an existing pending invitation.',
  'revoke-failed': 'Invitation could not be revoked.',
  'not-pending': 'Only an unexpired pending invitation can be resent.',
  unavailable: 'Invitation data is temporarily unavailable.',
  'member-change-failed': 'Role could not be changed. The last administrator cannot be demoted or removed.',
  'member-role-updated': 'Member role updated.',
  'member-remove-failed': 'Member could not be removed. The last administrator cannot be removed.',
  'member-removed': 'Member removed from the organization.',
}

export default async function TeamPage({ searchParams }: { searchParams: Promise<{ result?: string }> }) {
  if (isLocalDemoMode()) {
    return <main className="mx-auto max-w-3xl p-8"><p className="rounded-md border border-amber-400 bg-amber-50 p-4 text-amber-950">DEMO MODE · Team invitations are unavailable. No authenticated membership exists.</p></main>
  }

  const params = await searchParams
  let context
  try {
    context = await requireOrganizationRole(['administrator'])
  } catch (error) {
    if (error instanceof AuthenticationRequiredError) redirect('/login')
    if (error instanceof OrganizationAccessRequiredError) redirect('/access-denied')
    if (error instanceof OrganizationSelectionRequiredError) redirect('/access-denied?reason=select-organization')
    if (error instanceof SupabaseUnavailableError) redirect('/service-unavailable')
    throw error
  }

  const { data: invitations, error } = await context.client
    .rpc('expire_pending_organization_invitations', { target_organization_id: context.organizationId })
  if (error) redirect('/service-unavailable')

  const { data: invitationRows, error: invitationsError } = await context.client
    .from('organization_invitations')
    .select('id, email, role, status, created_at, expires_at, delivery_attempts, last_sent_at, last_delivery_error')
    .eq('organization_id', context.organizationId)
    .order('created_at', { ascending: false })
    .limit(100)
  if (invitationsError) redirect('/service-unavailable')

  const { data: members, error: membersError } = await context.client
    .from('organization_memberships')
    .select('user_id, role, created_at')
    .eq('organization_id', context.organizationId)
    .order('created_at', { ascending: true })
  if (membersError) redirect('/service-unavailable')

  return (
    <main className="mx-auto flex w-full max-w-5xl flex-col gap-6 p-6">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
        <p className="text-xs font-semibold tracking-wide text-teal uppercase">Organization access</p>
        <h1 className="mt-1 text-2xl font-semibold text-foreground">Team invitations</h1>
        <p className="mt-2 text-sm text-muted-foreground">Invitations are bound to a verified email address and expire after seven days.</p>
        </div>
        <form action={signOut}><Button variant="outline" type="submit">Sign out</Button></form>
      </header>

      {params.result && RESULTS[params.result] ? <p role="status" className="rounded-md border bg-secondary/60 p-3 text-sm">{RESULTS[params.result]}</p> : null}

      <section className="rounded-lg border bg-card">
        <div className="border-b px-5 py-3"><h2 className="text-base font-semibold">Organization members</h2></div>
        <ul className="divide-y">
          {members?.map((member) => (
            <li key={member.user_id} className="flex flex-wrap items-center justify-between gap-3 p-4">
              <div className="min-w-0">
                <p className="text-sm font-medium">{member.role.replaceAll('_', ' ')}</p>
                <p className="mt-1 truncate font-mono text-xs text-muted-foreground">{member.user_id}</p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <form action={changeMemberRole} className="flex items-center gap-2">
                  <input type="hidden" name="userId" value={member.user_id} />
                  <Select name="role" defaultValue={member.role}>
                    <SelectTrigger aria-label={`Role for ${member.user_id}`} className="w-48"><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="administrator">Administrator</SelectItem>
                      <SelectItem value="regulatory_manager">Regulatory Manager</SelectItem>
                      <SelectItem value="author">Author</SelectItem>
                      <SelectItem value="reviewer">Reviewer</SelectItem>
                      <SelectItem value="viewer">Read-only Viewer</SelectItem>
                    </SelectContent>
                  </Select>
                  <Button type="submit" size="sm" variant="outline">Update role</Button>
                </form>
                <form action={removeMember}>
                  <input type="hidden" name="userId" value={member.user_id} />
                  <Button type="submit" size="sm" variant="ghost">Remove</Button>
                </form>
              </div>
            </li>
          ))}
        </ul>
      </section>

      <section className="rounded-lg border bg-card p-5">
        <h2 className="text-base font-semibold">Invite a member</h2>
        <form action={createInvitation} className="mt-4 grid gap-3 sm:grid-cols-[minmax(0,1fr)_200px_auto] sm:items-end">
          <div className="flex flex-col gap-1.5">
            <label htmlFor="invite-email" className="text-sm font-medium">Email address</label>
            <Input id="invite-email" name="email" type="email" required maxLength={254} autoComplete="email" />
          </div>
          <div className="flex flex-col gap-1.5">
            <label htmlFor="invite-role" className="text-sm font-medium">Role</label>
            <Select name="role" defaultValue="author">
              <SelectTrigger id="invite-role"><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="regulatory_manager">Regulatory Manager</SelectItem>
                <SelectItem value="author">Author</SelectItem>
                <SelectItem value="reviewer">Reviewer</SelectItem>
                <SelectItem value="viewer">Read-only Viewer</SelectItem>
                <SelectItem value="administrator">Administrator</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <Button type="submit">Create invitation</Button>
        </form>
      </section>

      <section className="rounded-lg border bg-card">
        <div className="border-b px-5 py-3"><h2 className="text-base font-semibold">Invitation history</h2></div>
        {!invitationRows?.length ? <p className="p-5 text-sm text-muted-foreground">No invitations found.</p> : (
          <ul className="divide-y">
            {invitationRows.map((invitation) => (
              <li key={invitation.id} className="flex flex-wrap items-center justify-between gap-3 p-4">
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium">{invitation.email}</p>
                  <p className="mt-1 text-xs text-muted-foreground">{invitation.role.replaceAll('_', ' ')} · {invitation.status} · expires {new Date(invitation.expires_at).toLocaleDateString()}</p>
                  {invitation.last_delivery_error ? <p className="mt-1 text-xs text-destructive">Last email delivery failed; retry is available.</p> : null}
                </div>
                {invitation.status === 'pending' && new Date(invitation.expires_at).getTime() > Date.now() ? (
                  <div className="flex gap-2">
                    <form action={resendInvitation}><input type="hidden" name="invitationId" value={invitation.id} /><Button variant="outline" size="sm">Resend</Button></form>
                    <form action={revokeInvitation}><input type="hidden" name="invitationId" value={invitation.id} /><Button variant="outline" size="sm">Revoke</Button></form>
                  </div>
                ) : null}
              </li>
            ))}
          </ul>
        )}
      </section>
    </main>
  )
}
