import 'server-only'

export function isLocalDemoMode() {
  return process.env.NODE_ENV === 'development' && process.env.PHAELYNT_LOCAL_DEMO_MODE === 'true'
}
