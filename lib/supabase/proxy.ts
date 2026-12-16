import { createServerClient } from '@supabase/ssr'
import { NextResponse, type NextRequest } from 'next/server'
import { getSupabasePublicConfig } from './env'

export async function updateSession(request: NextRequest) {
  let response = NextResponse.next({ request })
  let config
  try {
    config = getSupabasePublicConfig()
  } catch {
    return response
  }
  if (!config) return response

  try {
    const supabase = createServerClient(config.url, config.publishableKey, {
      cookies: {
        getAll() {
          return request.cookies.getAll()
        },
        setAll(cookiesToSet, headers) {
          cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value))
          response = NextResponse.next({ request })
          cookiesToSet.forEach(({ name, value, options }) => response.cookies.set(name, value, options))
          Object.entries(headers).forEach(([name, value]) => response.headers.set(name, value))
        },
      },
    })
    const { error } = await supabase.auth.getClaims()
    if (error) {
      // Missing/invalid sessions stay unauthenticated; service failures are handled by protected server code.
      return response
    }
  } catch {
    // The proxy refreshes cookies but never authorizes a request. Protected server code fails closed.
  }
  return response
}
