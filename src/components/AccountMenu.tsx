'use client'
import Link from 'next/link'
import { useEffect, useRef, useState } from 'react'
import { userName, useAuth } from '@/lib/auth'

/** Signed-in users get an avatar with "My plan" and "Sign out"; everyone else gets "Log in" / "My plan". */
export function AccountMenu({ hasLocalPlan, compact = false }: { hasLocalPlan: boolean; compact?: boolean }) {
  const { user, loading } = useAuth()
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!open) return
    const onDown = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false)
    }
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false)
    document.addEventListener('mousedown', onDown)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('mousedown', onDown)
      document.removeEventListener('keydown', onKey)
    }
  }, [open])

  const linkCls = 'press inline-flex min-h-11 items-center rounded-xl px-2 font-semibold text-body hover:text-ink'
  if (loading) return <span className="inline-block h-9 w-9 rounded-full skeleton" aria-hidden="true" />
  if (!user) return <Link href={hasLocalPlan ? '/dashboard' : '/login'} className={linkCls}>{hasLocalPlan ? 'My plan' : 'Log in'}</Link>

  const name = userName(user) || user.email || 'Account'
  const photo = (user.user_metadata as { avatar_url?: string } | undefined)?.avatar_url
  const initials = name
    .split(/[\s@.]+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]!.toUpperCase())
    .join('')

  if (compact) {
    return (
      <div className="flex w-full flex-wrap items-center justify-between gap-3">
        <Link href="/dashboard" className={linkCls}>
          My plan
        </Link>
        <form action="/auth/signout" method="post">
          <button type="submit" className="min-h-11 px-2 text-sm font-semibold text-muted underline hover:text-ink">
            Sign out
          </button>
        </form>
      </div>
    )
  }

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        aria-expanded={open}
        aria-haspopup="menu"
        aria-label={`Account: ${name}`}
        onClick={() => setOpen((o) => !o)}
        className="press flex min-h-11 items-center gap-2 rounded-full p-1 pr-2 hover:bg-ground"
      >
        {photo ? (
          <img src={photo} alt="" width={34} height={34} referrerPolicy="no-referrer" className="h-[34px] w-[34px] rounded-full object-cover" />
        ) : (
          <span className="flex h-[34px] w-[34px] items-center justify-center rounded-full bg-brand-soft text-sm font-bold text-brand-dark">{initials}</span>
        )}
        <svg viewBox="0 0 20 20" className={`h-4 w-4 text-muted transition-transform ${open ? 'rotate-180' : ''}`} aria-hidden="true">
          <path d="M5 8l5 5 5-5" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </button>
      {open && (
        <div role="menu" className="animate-pop absolute right-0 top-full mt-2 w-64 whitespace-normal rounded-2xl border border-line bg-white p-2 shadow-[0_16px_40px_rgba(16,24,40,.12)]">
          <div className="px-3 py-2">
            <div className="truncate font-semibold">{name}</div>
            <div className="truncate text-sm text-muted">{user.email}</div>
          </div>
          <Link role="menuitem" href="/dashboard" onClick={() => setOpen(false)} className="flex min-h-11 items-center rounded-xl px-3 font-medium hover:bg-ground">
            My plan
          </Link>
          <form action="/auth/signout" method="post">
            <button role="menuitem" type="submit" className="flex min-h-11 w-full items-center rounded-xl px-3 text-left font-medium text-[#B42318] hover:bg-[#FEF3F2]">
              Sign out
            </button>
          </form>
        </div>
      )}
    </div>
  )
}
