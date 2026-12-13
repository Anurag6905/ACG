'use client'
import type { User } from '@supabase/supabase-js'
import { createContext, useContext, useEffect, useState, type ReactNode } from 'react'
import { track } from './analytics'
import { supabaseKey, supabaseUrl } from './env'
import { getBrowserSupabase } from './supabase/client'

interface Auth {
  configured: boolean
  /** Null while checking; false until Google is switched on in Supabase. */
  googleEnabled: boolean | null
  user: User | null
  loading: boolean
  signInWithGoogle: (next?: string) => Promise<string | null>
  sendMagicLink: (email: string, next?: string) => Promise<string | null>
}

const Ctx = createContext<Auth | null>(null)

const callback = (next: string) => `${window.location.origin}/auth/callback?next=${encodeURIComponent(next)}`

export function AuthProvider({ children }: { children: ReactNode }) {
  const sb = getBrowserSupabase()
  const [user, setUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(Boolean(sb))
  const [googleEnabled, setGoogleEnabled] = useState<boolean | null>(sb ? null : false)

  useEffect(() => {
    if (!sb) return
    // Public endpoint listing the sign-in providers that are switched on.
    fetch(`${supabaseUrl}/auth/v1/settings`, { headers: { apikey: supabaseKey } })
      .then((r) => r.json())
      .then((j: { external?: { google?: boolean } }) => setGoogleEnabled(Boolean(j.external?.google)))
      .catch(() => setGoogleEnabled(true))
  }, [sb])

  useEffect(() => {
    if (!sb) return
    sb.auth.getUser().then(({ data }) => {
      setUser(data.user)
      setLoading(false)
    })
    const { data } = sb.auth.onAuthStateChange((_e, session) => setUser(session?.user ?? null))
    return () => data.subscription.unsubscribe()
  }, [sb])

  const value: Auth = {
    configured: Boolean(sb),
    googleEnabled,
    user,
    loading,
    // Each returns an error message, or null on success.
    signInWithGoogle: async (next = '/dashboard') => {
      if (!sb) return 'Sign-in is not available yet.'
      if (googleEnabled === false) return 'Google sign-in is not switched on yet. Please use the email link for now.'
      track('login_started', { method: 'google' })
      const { error } = await sb.auth.signInWithOAuth({ provider: 'google', options: { redirectTo: callback(next) } })
      return error ? 'Google sign-in failed. Please try again.' : null
    },
    sendMagicLink: async (email, next = '/dashboard') => {
      if (!sb) return 'Sign-in is not available yet.'
      track('login_started', { method: 'email' })
      const { error } = await sb.auth.signInWithOtp({ email, options: { emailRedirectTo: callback(next) } })
      return error ? 'We could not send the link. Please check the address and try again.' : null
    },
  }
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>
}

export function useAuth() {
  const a = useContext(Ctx)
  if (!a) throw new Error('useAuth must be used inside AuthProvider')
  return a
}

/** First name from a Supabase user (Google gives full_name). */
export function userName(u: User | null): string {
  const m = (u?.user_metadata ?? {}) as { full_name?: string; name?: string }
  return m.full_name ?? m.name ?? ''
}
