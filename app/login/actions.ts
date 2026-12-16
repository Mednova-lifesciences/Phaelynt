'use server'

import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'

function getAppUrl() {
  const configured = process.env.PHAELYNT_APP_URL
  if (configured) {
    const url = new URL(configured)
    if (url.protocol !== 'https:' && !(process.env.NODE_ENV === 'development' && url.hostname === 'localhost' && url.protocol === 'http:')) {
      throw new Error('PHAELYNT_APP_URL must use HTTPS outside localhost development.')
    }
    return url.origin
  }
  if (process.env.NODE_ENV === 'development') return 'http://localhost:3000'
  throw new Error('PHAELYNT_APP_URL is required.')
}

export async function sendLoginLink(formData: FormData) {
  const email = String(formData.get('email') ?? '').trim().toLowerCase()
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) redirect('/login?error=invalid-email')

  let client
  try {
    client = await createClient()
    if (!client) redirect('/login?error=not-configured')
    const { error } = await client.auth.signInWithOtp({
      email,
      options: {
        shouldCreateUser: false,
        emailRedirectTo: `${getAppUrl()}/auth/callback`,
      },
    })
    if (error) redirect('/login?error=send-failed')
  } catch (error) {
    if (error && typeof error === 'object' && 'digest' in error) throw error
    redirect('/login?error=unavailable')
  }

  redirect('/login?sent=1')
}

export async function signOut() {
  try {
    const client = await createClient()
    if (client) {
      await client.auth.signOut()
    }
  } catch {
    // Always return to the public login page; protected operations still require verified claims.
  }
  redirect('/login')
}
