import type { Metadata } from 'next'
import { redirect } from 'next/navigation'
import { getUser } from '@/lib/supabase/server'
import LoginForm from './LoginForm'

export const metadata: Metadata = { title: 'Log in', robots: { index: false } }

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ error?: string; next?: string }> }) {
  const { error, next } = await searchParams
  const safeNext = next?.startsWith('/') && !next.startsWith('//') ? next : '/dashboard'
  if (await getUser()) redirect(safeNext)
  return <LoginForm failed={error === '1'} next={safeNext} />
}
