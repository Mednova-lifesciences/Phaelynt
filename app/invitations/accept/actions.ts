'use server'

import { redirect } from 'next/navigation'
import { requireUser } from '@/lib/auth/server'
import { AuthenticationRequiredError, SupabaseUnavailableError } from '@/lib/auth/errors'

export async function acceptInvitation(formData: FormData) {
  const invitationId = String(formData.get('invitationId') ?? '')
  if (!/^[0-9a-f-]{36}$/i.test(invitationId)) redirect('/invitations/accept?result=invalid')

  let context
  try {
    context = await requireUser()
  } catch (error) {
    if (error instanceof AuthenticationRequiredError) redirect('/login')
    if (error instanceof SupabaseUnavailableError) redirect('/service-unavailable')
    throw error
  }
  if (!context.user.email_confirmed_at) redirect('/invitations/accept?result=verify-email')
  const { data, error } = await context.client.rpc('accept_organization_invitation', { target_invitation_id: invitationId })
  if (error) redirect('/invitations/accept?result=unavailable')
  if (typeof data !== 'string') redirect('/invitations/accept?result=expired')
  redirect('/dashboard')
}
