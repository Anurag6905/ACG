'use client'
import { useState } from 'react'
import type { CountryCode } from '@/config/site'
import { track } from '@/lib/analytics'
import { useAuth } from '@/lib/auth'
import { isEmail } from '@/lib/dates'
import { useStore } from '@/lib/store'
import { Button } from './ui'

/** "Tell me when it launches": saves the visitor's email to the waitlist for one item. */
export function WaitlistButton({ item, country, label = 'Tell me when it launches', compact = false }: { item: string; country?: CountryCode; label?: string; compact?: boolean }) {
  const store = useStore()
  const { user } = useAuth()
  const known = user?.email ?? store.profile?.email ?? ''
  const [open, setOpen] = useState(false)
  const [email, setEmail] = useState(known)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const joined = store.waitlists.includes(item)

  async function join(address: string) {
    if (!isEmail(address)) {
      setError('Please enter a valid email address.')
      return
    }
    setBusy(true)
    setError('')
    const res = await fetch('/api/waitlist', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email: address, item, country }) }).catch(() => null)
    setBusy(false)
    if (!res?.ok) {
      const j = (await res?.json().catch(() => null)) as { error?: string } | null
      setError(j?.error ?? 'Something went wrong. Please try again.')
      return
    }
    store.joinedWaitlist(item)
    track(item === 'germany' ? 'germany_waitlist_joined' : 'waitlist_joined', { item })
  }

  if (joined) return <span role="status" className="inline-flex min-h-11 items-center font-semibold text-[#067647]">You are on the list. We will email you at launch.</span>

  if (!open) {
    return (
      <Button variant={compact ? 'ghost' : 'secondary'} className={compact ? 'min-h-8 px-0 py-0 text-sm text-brand-dark' : ''} onClick={() => (known ? join(known) : setOpen(true))} disabled={busy}>
        {busy ? 'Saving…' : label}
      </Button>
    )
  }
  const id = `wl-${item}`
  return (
    <form
      noValidate
      className="flex flex-col gap-2"
      onSubmit={(e) => {
        e.preventDefault()
        join(email.trim())
      }}
    >
      <label htmlFor={id} className="text-sm font-semibold">
        Your email
      </label>
      <div className="flex flex-wrap gap-2">
        <input
          id={id}
          type="email"
          autoComplete="email"
          autoFocus
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          aria-invalid={!!error}
          aria-describedby={error ? `${id}-err` : undefined}
          className="min-h-11 min-w-0 flex-1 rounded-xl border border-[#D0D5DD] bg-white px-3"
          placeholder="you@example.com"
        />
        <button type="submit" disabled={busy} className="min-h-11 rounded-xl bg-brand px-4 font-semibold text-white hover:bg-brand-dark">
          {busy ? 'Saving…' : 'Notify me'}
        </button>
      </div>
      {error && (
        <span id={`${id}-err`} className="text-sm text-[#B42318]">
          {error}
        </span>
      )}
    </form>
  )
}
