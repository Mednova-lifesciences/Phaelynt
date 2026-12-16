import 'server-only'

import { createClient as createSupabaseClient } from '@supabase/supabase-js'
import { getSupabasePublicConfig } from './env'

export function createAdminClient() {
  const config = getSupabasePublicConfig()
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY
  if (!config || !serviceRoleKey) {
    throw new Error('Supabase administrative configuration is unavailable.')
  }

  return createSupabaseClient(config.url, serviceRoleKey, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
      detectSessionInUrl: false,
    },
  })
}
