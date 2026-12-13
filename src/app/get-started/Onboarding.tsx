'use client'
import Link from 'next/link'
import { useEffect, useMemo, useRef, useState } from 'react'
import { WaitlistButton } from '@/components/WaitlistButton'
import { AvatarPlaceholder, Button, ButtonLink, Card, CheckIcon, Choice, GoogleIcon } from '@/components/ui'
import { CONTENT, type CountryCode } from '@/config/site'
import { track } from '@/lib/analytics'
import { userName, useAuth } from '@/lib/auth'
import type { BookingResult } from '@/lib/booking'
import { browserTimeZone, dateInZone, dayLabel, isEmail, timeLabel, zoneName } from '@/lib/dates'
import { downloadIcs, icsFile } from '@/lib/ics'
import { loc } from '@/lib/i18n'
import { clear, load, save } from '@/lib/storage'
import { useStore, type Profile, type Role } from '@/lib/store'

type Step = 1 | 2 | 3 | 4 | 5
const STEP_NAMES = { 1: 'Country', 2: 'Goals', 3: 'Free call', 4: 'Save plan' } as const
const TIME_LEFT = { 1: '2 minutes', 2: '90 seconds', 3: '1 minute', 4: '30 seconds' } as const
const DRAFT_KEY = 'acg:draft'

interface Draft {
  step: Step
  country: CountryCode | null
  role: Role
  startYear: string | null
  needs: string[]
  startsAt: string | null
  name: string
  email: string
  studentName: string
  under18: boolean
  parentEmail: string
  consent: boolean
  partnerOffers: boolean
}

const emptyDraft = (country: CountryCode | null): Draft => ({
  step: 1,
  country,
  role: 'student',
  startYear: null,
  needs: [],
  startsAt: null,
  name: '',
  email: '',
  studentName: '',
  under18: false,
  parentEmail: '',
  consent: false,
  partnerOffers: false,
})

function Field({ label, error, hint, ...input }: React.InputHTMLAttributes<HTMLInputElement> & { label: string; error?: string; hint?: string }) {
  const id = input.id ?? input.name
  const describedBy = error ? `${id}-err` : hint ? `${id}-hint` : undefined
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="font-semibold">
        {label}
      </label>
      <input
        id={id}
        aria-invalid={!!error}
        aria-describedby={describedBy}
        className={`min-h-[46px] rounded-xl border px-3.5 py-3 ${error ? 'border-[#D92D20]' : 'border-[#D0D5DD]'}`}
        {...input}
      />
      {hint && !error && (
        <span id={`${id}-hint`} className="text-sm text-muted">
          {hint}
        </span>
      )}
      {error && (
        <span id={`${id}-err`} className="text-sm text-[#B42318]">
          {error}
        </span>
      )}
    </div>
  )
}

type SlotState = { status: 'loading' | 'ready' | 'error'; slots: string[]; demo: boolean; error?: string }

export default function Onboarding({ initialCountry }: { initialCountry: CountryCode | null }) {
  const store = useStore()
  const auth = useAuth()
  const [d, setD] = useState<Draft>(() => emptyDraft(initialCountry))
  const [restored, setRestored] = useState(false)
  const [showErrors, setShowErrors] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [submitError, setSubmitError] = useState('')
  const [slotState, setSlotState] = useState<SlotState>({ status: 'loading', slots: [], demo: false })
  const [dayKey, setDayKey] = useState<string | null>(null)
  const [result, setResult] = useState<(BookingResult & { linkSent: boolean }) | null>(null)
  const headingRef = useRef<HTMLHeadingElement>(null)
  const tz = useMemo(() => browserTimeZone(), [])
  const step = d.step
  const c = d.country ? CONTENT[d.country] : null
  const L = (s: string) => (d.country ? loc(s, d.country) : s)
  const set = (patch: Partial<Draft>) => setD((x) => ({ ...x, ...patch }))

  // Restore a draft from this tab (e.g. after returning from Google sign-in), then keep it saved.
  useEffect(() => {
    const saved = load<Draft>(emptyDraft(initialCountry), DRAFT_KEY, 'session')
    setD(initialCountry && saved.step === 1 ? { ...saved, country: initialCountry } : saved)
    setRestored(true)
  }, [initialCountry])
  useEffect(() => {
    if (restored && step < 5) save(d, DRAFT_KEY, 'session')
  }, [d, restored, step])

  // Signed in with Google? Fill in the name and email once.
  const user = auth.user
  useEffect(() => {
    if (!user?.email) return
    setD((x) => ({ ...x, email: x.email || user.email!, name: x.name || userName(user) }))
  }, [user])

  useEffect(() => {
    track('onboarding_step_viewed', { step })
    headingRef.current?.focus()
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }, [step])

  // Load call times when the student reaches step 3.
  const country = d.country
  useEffect(() => {
    if (step !== 3 || !country) return
    let live = true
    setSlotState((s) => ({ ...s, status: 'loading', error: undefined }))
    fetch(`/api/slots?country=${country}`)
      .then(async (r) => {
        const j = (await r.json()) as { slots?: string[]; demo?: boolean; error?: string }
        if (!live) return
        if (!r.ok || !j.slots) setSlotState({ status: 'error', slots: [], demo: false, error: j.error ?? 'We could not load call times.' })
        else setSlotState({ status: 'ready', slots: j.slots, demo: !!j.demo })
      })
      .catch(() => {
        if (live) setSlotState({ status: 'error', slots: [], demo: false, error: 'We could not load call times. Check your connection.' })
      })
    return () => {
      live = false
    }
  }, [step, country])

  // Group slots by day in the student's own time zone; show the first four days.
  const days = useMemo(() => {
    const map = new Map<string, string[]>()
    for (const s of slotState.slots) {
      const key = dateInZone(new Date(s), tz)
      map.set(key, [...(map.get(key) ?? []), s])
    }
    return [...map.entries()].slice(0, 4).map(([key, slots]) => ({ key, label: dayLabel(slots[0], tz), slots }))
  }, [slotState.slots, tz])
  // The chosen day, the day of the chosen time, or the first day with free times.
  const activeDay = days.find((x) => x.key === dayKey) ?? (d.startsAt ? days.find((x) => x.slots.includes(d.startsAt!)) : undefined) ?? days[0]

  const errors = {
    name: d.name.trim().length < 2 ? 'Please enter your name.' : undefined,
    email: !isEmail(d.email) ? 'Please enter a valid email address.' : undefined,
    studentName: d.role === 'parent' && d.studentName.trim().length < 2 ? 'Please enter the student’s name.' : undefined,
    parentEmail: d.role === 'student' && d.under18 && !isEmail(d.parentEmail) ? 'Please enter a parent or guardian email.' : undefined,
    consent: !d.consent ? 'Please accept the Terms and Privacy Policy to continue.' : undefined,
  }
  const step4Valid = !Object.values(errors).some(Boolean)
  const slotChosen = !!d.startsAt && slotState.slots.includes(d.startsAt)
  const canNext = step === 1 ? !!d.country : step === 2 ? !!d.startYear && d.needs.length > 0 : step === 3 ? slotChosen : step4Valid

  const goTo = (s: Step) => set({ step: s })

  async function next() {
    if (step === 4) {
      if (!step4Valid) {
        setShowErrors(true)
        return
      }
      setSubmitting(true)
      setSubmitError('')
      const body = {
        country: d.country,
        role: d.role,
        startYear: d.startYear,
        needs: d.needs,
        startsAt: d.startsAt,
        timeZone: tz,
        name: d.name.trim(),
        email: d.email.trim(),
        studentName: d.role === 'parent' ? d.studentName.trim() : undefined,
        under18: d.role === 'student' && d.under18,
        parentEmail: d.role === 'student' && d.under18 ? d.parentEmail.trim() : undefined,
        partnerOffers: d.partnerOffers,
        consent: d.consent,
      }
      const res = await fetch('/api/book', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) }).catch(() => null)
      const json = (await res?.json().catch(() => null)) as (BookingResult & { error?: string }) | null
      if (!res?.ok || !json || json.error) {
        setSubmitting(false)
        setSubmitError(json?.error ?? 'We could not book your call. Check your connection and try again.')
        if (res?.status === 409) set({ startsAt: null, step: 3 })
        return
      }
      const profile: Profile = {
        country: d.country!,
        role: d.role,
        startYear: d.startYear!,
        needs: d.needs,
        startsAt: d.startsAt!,
        timeZone: tz,
        name: body.name,
        email: body.email,
        studentName: body.studentName,
        under18: body.under18,
        parentEmail: body.parentEmail,
        partnerOffers: d.partnerOffers,
        bookingId: json.bookingId,
        meetingUrl: json.meetingUrl,
        rescheduleUrl: json.rescheduleUrl,
        demo: json.demo,
        createdAt: new Date().toISOString(),
      }
      store.saveProfile(profile)
      // Not signed in yet? Email a sign-in link so they can reach the dashboard from any device.
      const linkSent = auth.configured && !auth.user ? !(await auth.sendMagicLink(profile.email, '/dashboard')) : false
      track('call_booked', { country: profile.country, needs: profile.needs.length, role: profile.role, demo: json.demo })
      clear(DRAFT_KEY, 'session')
      setResult({ ...json, linkSent })
      setSubmitting(false)
      goTo(5)
      return
    }
    if (!canNext) return
    track('onboarding_step_completed', { step })
    setSubmitError('')
    goTo((step + 1) as Step)
  }

  const toggleNeed = (n: string) => set({ needs: d.needs.includes(n) ? d.needs.filter((x) => x !== n) : [...d.needs, n] })

  const summary = [
    { k: 'Country', v: c?.label },
    { k: 'Starting', v: d.startYear },
    { k: 'Help with', v: d.needs.length ? d.needs.join(', ') : null },
    { k: 'Free call', v: d.startsAt ? `${dayLabel(d.startsAt, tz)}, ${timeLabel(d.startsAt, tz)}` : null },
  ]

  return (
    <main className="mx-auto w-full max-w-[1080px] px-6 pb-16 pt-8">
      {step < 5 && (
        <div className="mb-6">
          <div className="mb-3 flex justify-between text-sm text-muted">
            <span>
              Step {step} of 4 · {STEP_NAMES[step as 1 | 2 | 3 | 4]}
            </span>
            <span>About {TIME_LEFT[step as 1 | 2 | 3 | 4]} left</span>
          </div>
          <ol className="grid grid-cols-4 gap-2" aria-label="Steps">
            {([1, 2, 3, 4] as const).map((n) => {
              const doneStep = n < step
              const bar = <span className={`block h-1.5 rounded-full transition-colors duration-300 ${n <= step ? 'bg-brand' : 'bg-line'}`} />
              return (
                <li key={n} aria-current={n === step ? 'step' : undefined}>
                  {doneStep ? (
                    <button type="button" onClick={() => goTo(n)} className="group flex w-full flex-col gap-1.5 text-left" aria-label={`Back to step ${n}: ${STEP_NAMES[n]}`}>
                      {bar}
                      <span className="hidden text-xs font-semibold text-brand-dark group-hover:underline sm:block">✓ {STEP_NAMES[n]}</span>
                    </button>
                  ) : (
                    <div className="flex flex-col gap-1.5">
                      {bar}
                      <span className={`hidden text-xs font-semibold sm:block ${n === step ? 'text-ink' : 'text-[#98A2B3]'}`}>{STEP_NAMES[n]}</span>
                    </div>
                  )}
                </li>
              )
            })}
          </ol>
        </div>
      )}

      <div className="flex flex-wrap items-start gap-6">
        <Card className="flex min-w-0 flex-[999_1_560px] flex-col gap-6 p-6 sm:p-8">
          <div key={step} className="animate-rise flex flex-col gap-6">
          {step === 1 && (
            <>
              <div>
                <h1 ref={headingRef} tabIndex={-1} className="mb-1.5 text-[32px] font-bold outline-none">
                  Where do you want to study?
                </h1>
                <p className="text-muted">We will show prices, deadlines and call times for that country.</p>
              </div>
              <div className="grid gap-3.5 sm:grid-cols-3">
                {(Object.keys(CONTENT) as CountryCode[]).map((code) => (
                  <button
                    key={code}
                    type="button"
                    aria-pressed={d.country === code}
                    onClick={() => set(d.country === code ? {} : { country: code, needs: [], startYear: null, startsAt: null })}
                    className={`min-h-24 rounded-2xl border-2 p-4 text-left ${d.country === code ? 'border-brand bg-brand-soft' : 'border-line bg-white hover:border-[#98A2B3]'}`}
                  >
                    <strong className="block text-lg">{code === 'us' ? 'United States' : 'United Kingdom'}</strong>
                    <span className="text-sm text-muted">{code === 'us' ? 'US colleges · Common App' : 'UK universities · UCAS'}</span>
                  </button>
                ))}
                <div className="min-h-24 rounded-2xl border-2 border-dashed border-[#D0D5DD] bg-[#F9FAFB] p-4">
                  <strong className="block text-lg text-body">Germany</strong>
                  <span className="mb-1 block text-sm text-muted">Coming soon</span>
                  <WaitlistButton item="germany" label="Join the waitlist" compact />
                </div>
              </div>
              <div>
                <div className="mb-2.5 font-semibold" id="role-label">
                  I am a…
                </div>
                <div className="flex flex-wrap gap-2.5" role="group" aria-labelledby="role-label">
                  <Choice selected={d.role === 'student'} onClick={() => set({ role: 'student' })}>
                    Student
                  </Choice>
                  <Choice selected={d.role === 'parent'} onClick={() => set({ role: 'parent' })}>
                    Parent
                  </Choice>
                </div>
              </div>
            </>
          )}

          {step === 2 && c && (
            <>
              <div>
                <h1 ref={headingRef} tabIndex={-1} className="mb-1.5 text-[32px] font-bold outline-none">
                  When do you start, and where can we help?
                </h1>
                <p className="text-muted">Pick everything that applies. You can change this later.</p>
              </div>
              <div>
                <div className="mb-2.5 font-semibold">{c.startYearQuestion}</div>
                <div className="flex flex-wrap gap-2.5">
                  {c.startYears.map((y) => (
                    <Choice key={y} selected={d.startYear === y} onClick={() => set({ startYear: y })}>
                      {y}
                    </Choice>
                  ))}
                </div>
              </div>
              <div>
                <div className="mb-2.5 font-semibold">What do you need help with?</div>
                <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
                  {c.needs.map((n) => (
                    <Choice key={n} shape="tile" selected={d.needs.includes(n)} onClick={() => toggleNeed(n)}>
                      {n}
                    </Choice>
                  ))}
                </div>
              </div>
            </>
          )}

          {step === 3 && c && (
            <>
              <div>
                <h1 ref={headingRef} tabIndex={-1} className="mb-1.5 text-[32px] font-bold outline-none">
                  Book your free 20-minute plan call
                </h1>
                <p className="text-muted">Times are shown in your time zone ({zoneName(tz)}).</p>
              </div>
              {submitError && (
                <p role="alert" className="rounded-xl border border-[#FDA29B] bg-[#FEF3F2] px-4 py-3 text-sm text-[#B42318]">
                  {submitError}
                </p>
              )}
              <div className="flex items-center gap-4 rounded-2xl border border-line bg-[#F9FAFB] p-4">
                <AvatarPlaceholder size={64} />
                <div>
                  <div className="text-[13px] font-semibold text-[#067647]">Matched to you</div>
                  <strong>{L('[Counsellor name]')}</strong>
                  <div className="text-sm text-muted">{L(c.counsellorLine)}</div>
                </div>
              </div>
              {slotState.status === 'loading' && (
                <div role="status" aria-label="Loading call times" className="flex flex-col gap-3">
                  <div className="flex gap-2.5">
                    {[0, 1, 2, 3].map((i) => (
                      <span key={i} className="skeleton h-11 w-28" />
                    ))}
                  </div>
                  <div className="flex gap-2.5">
                    {[0, 1, 2].map((i) => (
                      <span key={i} className="skeleton h-11 w-24" />
                    ))}
                  </div>
                </div>
              )}
              {slotState.status === 'error' && (
                <p role="alert" className="text-[#B42318]">
                  {slotState.error}
                </p>
              )}
              {slotState.status === 'ready' && days.length === 0 && <p className="text-muted">No free times in the next few days. Please check back tomorrow.</p>}
              {slotState.status === 'ready' && days.length > 0 && (
                <>
                  {slotState.demo && <p className="rounded-xl bg-[#F2F4F7] px-4 py-2.5 text-sm text-muted">Demo mode: these are sample times and no real call is booked.</p>}
                  <fieldset>
                    <legend className="mb-2.5 font-semibold">Day</legend>
                    <div className="flex flex-wrap gap-2.5">
                      {days.map((day) => (
                        <Choice
                          key={day.key}
                          selected={activeDay?.key === day.key}
                          onClick={() => {
                            setDayKey(day.key)
                            if (!day.slots.includes(d.startsAt ?? '')) set({ startsAt: null })
                          }}
                        >
                          {day.label}
                        </Choice>
                      ))}
                    </div>
                  </fieldset>
                  {activeDay && (
                    <fieldset>
                      <legend className="mb-2.5 font-semibold">Time ({zoneName(tz)})</legend>
                      <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                        {activeDay.slots.map((s) => (
                          <Choice key={s} selected={d.startsAt === s} onClick={() => set({ startsAt: s })}>
                            {timeLabel(s, tz)}
                          </Choice>
                        ))}
                      </div>
                    </fieldset>
                  )}
                </>
              )}
            </>
          )}

          {step === 4 && c && (
            <form
              className="flex flex-col gap-4"
              onSubmit={(e) => {
                e.preventDefault()
                next()
              }}
              noValidate
            >
              <div>
                <h1 ref={headingRef} tabIndex={-1} className="mb-1.5 text-[32px] font-bold outline-none">
                  Save your plan
                </h1>
                <p className="text-muted">No password. Sign in with Google, or we email you a sign-in link.</p>
              </div>
              {auth.configured && auth.googleEnabled && !auth.user && (
                <>
                  <Button variant="secondary" onClick={() => auth.signInWithGoogle('/get-started')}>
                    <GoogleIcon />
                    Fill in with Google
                  </Button>
                  <div className="flex items-center gap-3 text-sm text-muted">
                    <span className="h-px flex-1 bg-line" />
                    or type your details
                    <span className="h-px flex-1 bg-line" />
                  </div>
                </>
              )}
              {auth.user && <p className="rounded-xl bg-[#ECFDF3] px-4 py-2.5 text-sm text-[#067647]">Signed in as {auth.user.email}</p>}
              <Field
                label={d.role === 'parent' ? 'Your name (parent)' : 'Your name'}
                name="name"
                autoComplete="name"
                placeholder="First and last name"
                value={d.name}
                onChange={(e) => set({ name: e.target.value })}
                error={showErrors ? errors.name : undefined}
              />
              <Field
                label="Email"
                name="email"
                type="email"
                autoComplete="email"
                placeholder="you@example.com"
                value={d.email}
                onChange={(e) => set({ email: e.target.value })}
                error={showErrors ? errors.email : undefined}
              />
              {d.role === 'parent' && (
                <Field
                  label="Student’s name"
                  name="studentName"
                  placeholder="First and last name"
                  value={d.studentName}
                  onChange={(e) => set({ studentName: e.target.value })}
                  error={showErrors ? errors.studentName : undefined}
                />
              )}
              {d.role === 'student' && (
                <label className="flex min-h-11 cursor-pointer items-center gap-2.5">
                  <input type="checkbox" className="h-5 w-5 accent-brand" checked={d.under18} onChange={(e) => set({ under18: e.target.checked })} />I am under 18
                </label>
              )}
              {d.role === 'student' && d.under18 && (
                <Field
                  label="Parent or guardian email"
                  name="parentEmail"
                  type="email"
                  placeholder="parent@example.com"
                  hint="We copy them on bookings and payments."
                  value={d.parentEmail}
                  onChange={(e) => set({ parentEmail: e.target.value })}
                  error={showErrors ? errors.parentEmail : undefined}
                />
              )}
              <div className="flex flex-col gap-2.5 border-t border-line pt-4 text-[15px]">
                <label className="flex cursor-pointer items-start gap-2.5">
                  <input
                    type="checkbox"
                    className="mt-0.5 h-5 w-5 flex-none accent-brand"
                    checked={d.consent}
                    onChange={(e) => set({ consent: e.target.checked })}
                    aria-describedby={showErrors && errors.consent ? 'consent-err' : undefined}
                  />
                  <span>
                    I agree to the{' '}
                    <Link href="/terms" target="_blank" className="underline">
                      Terms
                    </Link>{' '}
                    and{' '}
                    <Link href="/privacy" target="_blank" className="underline">
                      Privacy Policy
                    </Link>
                    . My data is handled under GDPR by a team based in India. (Required)
                  </span>
                </label>
                {showErrors && errors.consent && (
                  <span id="consent-err" className="text-sm text-[#B42318]">
                    {errors.consent}
                  </span>
                )}
                <label className="flex cursor-pointer items-start gap-2.5 text-muted">
                  <input type="checkbox" className="mt-0.5 h-5 w-5 flex-none accent-brand" checked={d.partnerOffers} onChange={(e) => set({ partnerOffers: e.target.checked })} />
                  <span>
                    Send me partner offers, such as {c.code === 'uk' ? 'student accommodation' : 'student loan comparisons'}. We may earn a referral fee.{' '}
                    <Link href="/partner-disclosure" target="_blank" className="underline">
                      How we make money
                    </Link>{' '}
                    (Optional)
                  </span>
                </label>
              </div>
              {submitError && (
                <p role="alert" className="text-sm text-[#B42318]">
                  {submitError}
                </p>
              )}
              <button type="submit" hidden />
            </form>
          )}

          {step === 5 && c && store.profile && result && (
            <div className="flex flex-col gap-5" aria-live="polite">
              <div className="animate-pop flex h-14 w-14 items-center justify-center rounded-full bg-[#ECFDF3] text-[#067647]">
                <CheckIcon className="h-7 w-7" />
              </div>
              <div>
                <h1 ref={headingRef} tabIndex={-1} className="mb-1.5 text-[34px] font-bold outline-none">
                  You are booked
                </h1>
                <p className="text-muted">
                  Your free plan call is on {dayLabel(store.profile.startsAt, tz)} at {timeLabel(store.profile.startsAt, tz)} ({zoneName(tz)}).{' '}
                  {result.demo
                    ? 'This is a demo booking, so no emails were sent.'
                    : result.linkSent
                      ? `We sent the details and a sign-in link to ${store.profile.email}.`
                      : `We sent the details to ${store.profile.email}.`}
                </p>
              </div>
              <div className="rounded-2xl border border-line bg-[#F9FAFB] p-5">
                <strong className="mb-2 block">Before the call (5 minutes)</strong>
                <ul className="list-disc pl-5 text-body">
                  {c.prep.map((p) => (
                    <li key={p} className="py-0.5">
                      {p}
                    </li>
                  ))}
                </ul>
              </div>
              <div className="flex flex-wrap gap-3">
                <ButtonLink href="/dashboard">Go to my dashboard</ButtonLink>
                <Button
                  variant="secondary"
                  onClick={() =>
                    downloadIcs(
                      'free-plan-call.ics',
                      icsFile({
                        uid: result.bookingId,
                        start: store.profile!.startsAt,
                        minutes: 20,
                        title: 'Free plan call',
                        description: loc(`20-minute plan call with your counsellor. Please bring ${c.bringItem}.`, c.code),
                        url: result.meetingUrl,
                      }),
                    )
                  }
                >
                  Add to calendar
                </Button>
              </div>
            </div>
          )}

          </div>
          {step < 5 && (
            <div className="sticky bottom-0 -mx-6 -mb-6 flex items-center justify-between gap-3 rounded-b-2xl border-t border-line bg-white/95 px-6 py-4 backdrop-blur sm:static sm:mx-0 sm:mb-0 sm:bg-transparent sm:px-0 sm:pb-0 sm:pt-5">
              {step > 1 ? (
                <Button variant="ghost" className="px-1" onClick={() => goTo((step - 1) as Step)}>
                  ← Back
                </Button>
              ) : (
                <span />
              )}
              <Button onClick={next} disabled={(step < 4 && !canNext) || submitting} className="px-6">
                {submitting ? 'Booking…' : step === 3 ? 'Book this time' : step === 4 ? 'Confirm my free call' : 'Continue'}
              </Button>
            </div>
          )}
        </Card>

        <aside className="flex flex-[1_1_280px] flex-col gap-4">
          <Card className="p-6">
            <strong className="mb-3 block">Your plan so far</strong>
            {summary.map((row) => (
              <div key={row.k} className="flex justify-between gap-3 border-t border-[#F2F4F7] py-2 text-sm">
                <span className="text-muted">{row.k}</span>
                {row.v ? <span className="animate-fade text-right font-semibold">{row.v}</span> : <span className="text-right text-[#98A2B3]">Not chosen</span>}
              </div>
            ))}
          </Card>
          <Card className="flex flex-col gap-2 p-6 text-sm text-body">
            <strong className="text-base text-ink">What you get for free</strong>
            <span>• A personal timeline with every deadline</span>
            <span>• A 20-minute call with a matched {L('counsellor')}</span>
            <span>• Free tools, with your results saved</span>
            <span className="pt-1.5 text-muted">No card needed. Paid help is optional.</span>
          </Card>
        </aside>
      </div>
    </main>
  )
}
