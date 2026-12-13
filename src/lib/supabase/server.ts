import 'server-only'
import { createServerClient } from '@supabase/ssr'
import { createClient, type SupabaseClient } from '@supabase/supabase-js'
import { cookies } from 'next/headers'
import { supabaseConfigured, supabaseKey, supabaseUrl } from '../env'

/** Supabase client acting as the signed-in visitor (row-level security applies). Null when not configured. */
export async function getServerSupabase(): Promise<SupabaseClient | null> {
  if (!supabaseConfigured) return null
  const store = await cookies()
  return createServerClient(supabaseUrl, supabaseKey, {
    cookies: {
      getAll: () => store.getAll(),
      setAll: (list) => {
        try {
          list.forEach(({ name, value, options }) => store.set(name, value, options))
        } catch {
          /* called from a Server Component: the proxy refreshes the session instead */
        }
      },
    },
  })
}

/** Admin client with the secret key: bypasses row-level security, server only. Null when not configured. */
export function getAdminSupabase(): SupabaseClient | null {
  const secret = process.env.SUPABASE_SECRET_KEY ?? process.env.SUPABASE_SERVICE_ROLE_KEY
  if (!supabaseUrl || !secret) return null
  return createClient(supabaseUrl, secret, { auth: { persistSession: false, autoRefreshToken: false } })
}

export async function getUser() {
  const sb = await getServerSupabase()
  if (!sb) return null
  const { data } = await sb.auth.getUser()
  return data.user
}
