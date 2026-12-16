import { createClient } from '@supabase/supabase-js'

const required = [
  'NEXT_PUBLIC_SUPABASE_URL',
  'SUPABASE_SERVICE_ROLE_KEY',
  'BOOTSTRAP_ADMIN_USER_ID',
  'BOOTSTRAP_ADMIN_EMAIL',
  'BOOTSTRAP_ORG_NAME',
  'BOOTSTRAP_ORG_SLUG',
]

for (const name of required) {
  if (!process.env[name]?.trim()) {
    console.error(`Missing required environment variable: ${name}`)
    process.exit(1)
  }
}

const userId = process.env.BOOTSTRAP_ADMIN_USER_ID.trim()
const email = process.env.BOOTSTRAP_ADMIN_EMAIL.trim().toLowerCase()
const organizationName = process.env.BOOTSTRAP_ORG_NAME.trim()
const organizationSlug = process.env.BOOTSTRAP_ORG_SLUG.trim()

if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(userId)) {
  console.error('BOOTSTRAP_ADMIN_USER_ID must be a UUID')
  process.exit(1)
}
if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
  console.error('BOOTSTRAP_ADMIN_EMAIL is invalid')
  process.exit(1)
}
if (organizationName.length < 1 || organizationName.length > 200) {
  console.error('BOOTSTRAP_ORG_NAME must contain 1 to 200 characters')
  process.exit(1)
}
if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(organizationSlug)) {
  console.error('BOOTSTRAP_ORG_SLUG must be lowercase alphanumeric segments separated by single hyphens')
  process.exit(1)
}

const supabase = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL.trim(), process.env.SUPABASE_SERVICE_ROLE_KEY.trim(), {
  auth: { autoRefreshToken: false, persistSession: false, detectSessionInUrl: false },
})

const { data: userResult, error: userError } = await supabase.auth.admin.getUserById(userId)
if (userError || !userResult.user) {
  console.error('The bootstrap Auth user could not be verified.')
  process.exit(1)
}
if (userResult.user.email?.trim().toLowerCase() !== email || !userResult.user.email_confirmed_at) {
  console.error('The Auth user email must match BOOTSTRAP_ADMIN_EMAIL and be verified.')
  process.exit(1)
}

const { data: organizationId, error } = await supabase.rpc('bootstrap_first_organization', {
  target_admin_user_id: userId,
  expected_admin_email: email,
  target_organization_name: organizationName,
  target_organization_slug: organizationSlug,
})
if (error || typeof organizationId !== 'string') {
  console.error(error?.code === 'P0001' && error.message.includes('already completed')
    ? 'Initial organization bootstrap has already completed; refusing to repeat it.'
    : 'Bootstrap failed. Check the reviewed migration and server configuration.')
  process.exit(1)
}

console.log(`Initial Phaelynt organization created: ${organizationId}`)
