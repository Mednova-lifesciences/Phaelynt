import 'server-only'

import type { User } from '@supabase/supabase-js'
import { createClient } from '@/lib/supabase/server'
import { isLocalDemoMode } from './demo'
import {
  AuthenticationRequiredError,
  OrganizationAccessRequiredError,
  OrganizationSelectionRequiredError,
  SupabaseUnavailableError,
} from './errors'

export type OrganizationRole = 'administrator' | 'regulatory_manager' | 'author' | 'reviewer' | 'viewer'

const ORGANIZATION_ROLES: OrganizationRole[] = ['administrator', 'regulatory_manager', 'author', 'reviewer', 'viewer']

export interface AuthenticatedContext {
  client: NonNullable<Awaited<ReturnType<typeof createClient>>>
  user: User
}

export interface OrganizationContext extends AuthenticatedContext {
  organizationId: string
  role: OrganizationRole
}

function isUnavailableError(error: unknown) {
  if (!error || typeof error !== 'object') return false
  const candidate = error as { name?: string; status?: number }
  if (candidate.name === 'AuthSessionMissingError' || candidate.name === 'AuthInvalidJwtError' || candidate.name === 'AuthInvalidTokenResponseError') return false
  return candidate.name === 'AuthRetryableFetchError'
    || candidate.status === 0
    || candidate.status === 408
    || candidate.status === 429
    || (typeof candidate.status === 'number' && candidate.status >= 500)
}

export async function requireUser(): Promise<AuthenticatedContext> {
  if (isLocalDemoMode()) throw new AuthenticationRequiredError()

  let client: Awaited<ReturnType<typeof createClient>>
  try {
    client = await createClient()
  } catch {
    throw new SupabaseUnavailableError()
  }
  if (!client) throw new SupabaseUnavailableError()

  let claims: Awaited<ReturnType<typeof client.auth.getClaims>>
  try {
    claims = await client.auth.getClaims()
  } catch {
    throw new SupabaseUnavailableError()
  }

  if (claims.error) {
    if (isUnavailableError(claims.error)) throw new SupabaseUnavailableError()
    throw new AuthenticationRequiredError()
  }

  const userId = claims.data?.claims?.sub
  if (typeof userId !== 'string') throw new AuthenticationRequiredError()

  let userResult: Awaited<ReturnType<typeof client.auth.getUser>>
  try {
    userResult = await client.auth.getUser()
  } catch {
    throw new SupabaseUnavailableError()
  }
  if (userResult.error) {
    if (isUnavailableError(userResult.error)) throw new SupabaseUnavailableError()
    throw new AuthenticationRequiredError()
  }
  if (!userResult.data.user || userResult.data.user.id !== userId) throw new AuthenticationRequiredError()

  return { client, user: userResult.data.user }
}

export async function requireOrganizationMembership(organizationId?: string): Promise<OrganizationContext> {
  const context = await requireUser()
  let query = context.client
    .from('organization_memberships')
    .select('organization_id, role')
    .eq('user_id', context.user.id)
    .order('created_at', { ascending: true })
    .limit(2)

  if (organizationId) query = query.eq('organization_id', organizationId)

  const result = await query
  if (result.error) throw new SupabaseUnavailableError()
  const membership = result.data?.[0]
  if (!membership || !ORGANIZATION_ROLES.includes(membership.role as OrganizationRole)) {
    throw new OrganizationAccessRequiredError()
  }
  if (!organizationId && result.data.length > 1) throw new OrganizationSelectionRequiredError()

  return { ...context, organizationId: membership.organization_id, role: membership.role as OrganizationRole }
}

export async function requireOrganizationRole(
  allowedRoles: OrganizationRole[],
  organizationId?: string,
): Promise<OrganizationContext> {
  const context = await requireOrganizationMembership(organizationId)
  if (!allowedRoles.includes(context.role)) throw new OrganizationAccessRequiredError()
  return context
}
