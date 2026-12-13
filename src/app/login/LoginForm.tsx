'use client'
import Link from 'next/link'
import { useState } from 'react'
import { Button, Card, Container, GoogleIcon } from '@/components/ui'
import { useAuth } from '@/lib/auth'
import { isEmail } from '@/lib/dates'

export default function LoginForm({ failed, next }: { failed: boolean; next: string }) {
  const auth = useAuth()
  const [email, setEmail] = useState('')
  const [error, setError] = useState(failed ? 'That sign-in link did not work or has expired. Please try again.' : '')
  const [sent, setSent] = useState(false)
  const [busy, setBusy] = useState(false)

  async function google() {
    setBusy(true)
    const err = await auth.signInWithGoogle(next)
    if (err) {
      setError(err)
      setBusy(false)
    }
  }

  async function magic(e: React.FormEvent) {
    e.preventDefault()
    if (!isEmail(email)) {
      setError('Please enter a valid email address.')
      return
    }
    setBusy(true)
    setError('')
    const err = await auth.sendMagicLink(email.trim(), next)
    setBusy(false)
    if (err) setError(err)
    else setSent(true)
  }

  return (
    <main>
      <Container className="py-16">
        <Card className="animate-rise mx-auto flex max-w-md flex-col gap-5 p-8">
          <div>
            <h1 className="mb-1.5 text-3xl font-bold">Log in</h1>
            <p className="text-muted">See your plan, your next call and your tasks. No password needed.</p>
          </div>

          {!auth.configured && (
            <p role="status" className="rounded-xl border border-[#FED7AA] bg-[#FFF7ED] px-4 py-3 text-sm text-[#7C2D12]">
              Sign-in is not switched on yet. Your plan is saved in this browser for now.
              {process.env.NODE_ENV !== 'production' && ' (Developers: set the Supabase keys in .env.local.)'}
            </p>
          )}

          {sent ? (
            <div role="status" className="rounded-xl bg-[#ECFDF3] p-4 text-[#067647]">
              <strong className="block">Check your email</strong>
              We sent a sign-in link to {email}. It works once and expires in an hour.
            </div>
          ) : (
            <>
              <Button variant="secondary" onClick={google} disabled={busy || !auth.configured || auth.googleEnabled === false} className="w-full">
                <GoogleIcon />
                Continue with Google
              </Button>
              {auth.configured && auth.googleEnabled === false && <p className="-mt-2 text-center text-sm text-muted">Google sign-in is coming soon. Use the email link below.</p>}
              <div className="flex items-center gap-3 text-sm text-muted">
                <span className="h-px flex-1 bg-line" />
                or
                <span className="h-px flex-1 bg-line" />
              </div>
              <form noValidate onSubmit={magic} className="flex flex-col gap-3">
                <label htmlFor="login-email" className="font-semibold">
                  Email
                </label>
                <input
                  id="login-email"
                  type="email"
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  aria-invalid={!!error}
                  aria-describedby={error ? 'login-err' : undefined}
                  placeholder="you@example.com"
                  className="min-h-[46px] rounded-xl border border-[#D0D5DD] px-3.5"
                />
                <Button type="submit" disabled={busy || !auth.configured}>
                  {busy ? 'Sending…' : 'Email me a sign-in link'}
                </Button>
              </form>
            </>
          )}
          {error && (
            <p id="login-err" role="alert" className="text-sm text-[#B42318]">
              {error}
            </p>
          )}
          <p className="text-sm text-muted">
            New here?{' '}
            <Link href="/get-started" className="font-semibold text-brand">
              Get your free plan
            </Link>
            . By signing in you agree to our{' '}
            <Link href="/terms" className="underline">
              Terms
            </Link>{' '}
            and{' '}
            <Link href="/privacy" className="underline">
              Privacy Policy
            </Link>
            .
          </p>
        </Card>
      </Container>
    </main>
  )
}
