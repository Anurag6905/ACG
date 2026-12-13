// Which integrations are switched on. Everything still runs without them, in demo mode, outside production.

export const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL ?? ''
export const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ?? process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? ''
export const supabaseConfigured = Boolean(supabaseUrl && supabaseKey)

/** Demo bookings and waitlists are allowed in development, or when ALLOW_DEMO_MODE=true (e2e tests). Never silently in production. */
export const demoAllowed = () => process.env.NODE_ENV !== 'production' || process.env.ALLOW_DEMO_MODE === 'true'
