'use server'

import { redirect } from 'next/navigation'
import { createAdminClient } from '@/lib/supabase/admin'
import { requireOrganizationRole } from '@/lib/auth/server'
import { AuthenticationRequiredError, OrganizationAccessRequiredError, OrganizationSelectionRequiredError, SupabaseUnavailableError } from '@/lib/auth/errors'

const INVITABLE_ROLES = ['administrator', 'regulatory_manager', 'author', 'reviewer', 'viewer'] as const

async function requireTeamAdministrator() {
  try {
    return await requireOrganizationRole(['administrator'])
  } catch (error) {
    if (error instanceof AuthenticationRequiredError) redirect('/login')
    if (error instanceof OrganizationAccessRequiredError) redirect('/access-denied')
    if (error instanceof OrganizationSelectionRequiredError) redirect('/access-denied?reason=select-organization')
    if (error instanceof SupabaseUnavailableError) redirect('/service-unavailable')
    throw error
  }
}

function getAppUrl() {
  const value = process.env.PHAELYNT_APP_URL
  if (!value) throw new Error('PHAELYNT_APP_URL is required to send invitations.')
  const url = new URL(value)
  if (url.protocol !== 'https:' && !(process.env.NODE_ENV === 'development' && url.hostname === 'localhost' && url.protocol === 'http:')) {
    throw new Error('PHAELYNT_APP_URL must use HTTPS outside localhost development.')
  }
  return url.origin
}

async function recordDelivery(invitationId: string, actorId: string, delivered: boolean) {
  const admin = createAdminClient()
  const { error } = await admin.rpc('record_invitation_delivery', {
    target_invitation_id: invitationId,
    target_actor_id: actorId,
    delivered,
  })
  if (error) throw new Error('Could not record invitation delivery status.')
}

async function sendInvitation(invitationId: string, email: string, context: Awaited<ReturnType<typeof requireOrganizationRole>>) {
  const admin = createAdminClient()
  const nextPath = `/invitations/accept?id=${encodeURIComponent(invitationId)}`
  const redirectTo = `${getAppUrl()}/auth/callback?next=${encodeURIComponent(nextPath)}`
  const invitationResult = await admin.auth.admin.inviteUserByEmail(email, { redirectTo })
  if (!invitationResult.error) {
    await recordDelivery(invitationId, context.user.id, true)
    return true
  }

  if (invitationResult.error.code !== 'email_exists' && invitationResult.error.code !== 'user_already_exists') {
    await recordDelivery(invitationId, context.user.id, false)
    return false
  }
  const loginResult = await context.client.auth.signInWithOtp({
    email,
    options: { shouldCreateUser: false, emailRedirectTo: redirectTo },
  })
  await recordDelivery(invitationId, context.user.id, !loginResult.error)
  return !loginResult.error
}

export async function createInvitation(formData: FormData) {
  const email = String(formData.get('email') ?? '').trim().toLowerCase()
  const role = String(formData.get('role') ?? '')
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || !INVITABLE_ROLES.includes(role as (typeof INVITABLE_ROLES)[number])) {
    redirect('/team?result=invalid')
  }

  const context = await requireTeamAdministrator()
  const { data: invitationId, error } = await context.client.rpc('create_organization_invitation', {
    target_organization_id: context.organizationId,
    target_email: email,
    target_role: role,
    expires_in_days: 7,
  })
  if (error || typeof invitationId !== 'string') redirect('/team?result=create-failed')

  let sent = false
  try {
    sent = await sendInvitation(invitationId, email, context)
  } catch {
    try {
      await recordDelivery(invitationId, context.user.id, false)
    } catch {
      // The pending invitation remains; admins can retry delivery from the team page.
    }
    redirect('/team?result=delivery-failed')
  }
  redirect(`/team?result=${sent ? 'sent' : 'delivery-failed'}`)
}

export async function resendInvitation(formData: FormData) {
  const invitationId = String(formData.get('invitationId') ?? '')
  if (!/^[0-9a-f-]{36}$/i.test(invitationId)) redirect('/team?result=invalid')
  const context = await requireTeamAdministrator()
  const { data: invitation, error } = await context.client
    .from('organization_invitations')
    .select('id, email, status, expires_at')
    .eq('id', invitationId)
    .eq('organization_id', context.organizationId)
    .maybeSingle()
  if (error || !invitation) redirect('/team?result=unavailable')
  if (invitation.status !== 'pending' || new Date(invitation.expires_at).getTime() <= Date.now()) redirect('/team?result=not-pending')

  let sent = false
  try {
    sent = await sendInvitation(invitation.id, invitation.email, context)
  } catch {
    try {
      await recordDelivery(invitation.id, context.user.id, false)
    } catch {
      // Preserve the invitation and surface the retryable delivery failure.
    }
    redirect('/team?result=delivery-failed')
  }
  redirect(`/team?result=${sent ? 'resent' : 'delivery-failed'}`)
}

export async function revokeInvitation(formData: FormData) {
  const invitationId = String(formData.get('invitationId') ?? '')
  if (!/^[0-9a-f-]{36}$/i.test(invitationId)) redirect('/team?result=invalid')
  const context = await requireTeamAdministrator()
  const { data, error } = await context.client.rpc('revoke_organization_invitation', { target_invitation_id: invitationId })
  if (error) redirect('/team?result=revoke-failed')
  redirect(`/team?result=${data === 'expired' ? 'expired' : 'revoked'}`)
}

export async function changeMemberRole(formData: FormData) {
  const userId = String(formData.get('userId') ?? '')
  const role = String(formData.get('role') ?? '')
  if (!/^[0-9a-f-]{36}$/i.test(userId) || !INVITABLE_ROLES.includes(role as (typeof INVITABLE_ROLES)[number])) {
    redirect('/team?result=invalid')
  }
  const context = await requireTeamAdministrator()
  const { error } = await context.client.rpc('change_organization_member_role', {
    target_organization_id: context.organizationId,
    target_user_id: userId,
    target_role: role,
  })
  if (error) redirect('/team?result=member-change-failed')
  redirect('/team?result=member-role-updated')
}

export async function removeMember(formData: FormData) {
  const userId = String(formData.get('userId') ?? '')
  if (!/^[0-9a-f-]{36}$/i.test(userId)) redirect('/team?result=invalid')
  const context = await requireTeamAdministrator()
  const { error } = await context.client.rpc('remove_organization_member', {
    target_organization_id: context.organizationId,
    target_user_id: userId,
  })
  if (error) redirect('/team?result=member-remove-failed')
  redirect('/team?result=member-removed')
}
