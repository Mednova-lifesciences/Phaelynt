import { NextResponse, type NextRequest } from 'next/server'
import { createClient } from '@/lib/supabase/server'

function safeNextPath(value: string | null) {
  if (!value || value.includes('\\') || value.startsWith('//')) return '/dashboard'
  if (value === '/dashboard' || value.startsWith('/invitations/accept?')) return value
  return '/dashboard'
}

export async function GET(request: NextRequest) {
  const code = request.nextUrl.searchParams.get('code')
  const tokenHash = request.nextUrl.searchParams.get('token_hash')
  const type = request.nextUrl.searchParams.get('type')
  const otpType = type === 'invite' || type === 'magiclink' ? type : null
  if (!code && !(tokenHash && otpType)) return NextResponse.redirect(new URL('/login?error=callback', request.url))

  try {
    const client = await createClient()
    if (!client) return NextResponse.redirect(new URL('/service-unavailable', request.url))
    const result = code
      ? await client.auth.exchangeCodeForSession(code)
      : await client.auth.verifyOtp({ token_hash: tokenHash!, type: otpType! })
    const { error } = result
    if (error) return NextResponse.redirect(new URL('/login?error=callback', request.url))

    const next = safeNextPath(request.nextUrl.searchParams.get('next'))
    return NextResponse.redirect(new URL(next, request.url))
  } catch {
    return NextResponse.redirect(new URL('/service-unavailable', request.url))
  }
}
