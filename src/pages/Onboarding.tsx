import { useEffect, useMemo, useRef, useState } from 'react'
import { CONTENT, type CountryCode } from '../config/site'
import { track } from '../lib/analytics'
import { bookFreeCall, joinGermanyWaitlist } from '../lib/api'
import { isEmail, nextBookableDays } from '../lib/dates'
import { useStore, type Profile, type Role } from '../lib/store'
import { Button, ButtonLink, Card, CheckIcon, Choice } from '../components/ui'

type Step = 1 | 2 | 3 | 4 | 5
const STEP_NAMES = { 1: 'Country', 2: 'Goals', 3: 'Free call', 4: 'Save plan' } as const
const TIME_LEFT = { 1: '2 minutes', 2: '90 seconds', 3: '1 minute', 4: '30 seconds' } as const

interface Draft {
  country: CountryCode | null
  role: Role
  startYear: string | null
  needs: string[]
  day: string | null
  slot: string | null
  name: string
  email: string
  studentName: string
  under18: boolean
  parentEmail: string
  consent: boolean
  partnerOffers: boolean
}

const emptyDraft = (country: CountryCode | null): Draft => ({
  country,
  role: 'student',
  startYear: null,
  needs: [],
  day: null,
  slot: null,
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
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="font-semibold">
        {label}
      </label>
      <input
        id={id}
        aria-invalid={!!error}
        aria-describedby={error ? `${id}-err` : undefined}
        className={`min-h-[46px] rounded-xl border px-3.5 py-3 ${error ? 'border-[#D92D20]' : 'border-[#D0D5DD]'}`}
        {...input}
      />
      {hint && !error && <span className="text-sm text-muted">{hint}</span>}
      {error && (
        <span id={`${id}-err`} className="text-sm text-[#B42318]">
          {error}
        </span>
      )}
    </div>
  )
}

export default function Onboarding() {
  const store = useStore()
  const [step, setStep] = useState<Step>(1)
  const [d, setD] = useState<Draft>(() => emptyDraft(null))
  const [showErrors, setShowErrors] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [calHint, setCalHint] = useState(false)
  const headingRef = useRef<HTMLHeadingElement>(null)
  const days = useMemo(() => nextBookableDays(4), [])
  const c = d.country ? CONTENT[d.country] : null
  const set = (patch: Partial<Draft>) => setD((x) => ({ ...x, ...patch }))

  useEffect(() => {
    track('onboarding_step_viewed', { step })
    headingRef.current?.focus()
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }, [step])

  const errors = {
    name: d.name.trim().length < 2 ? 'Please enter your name.' : undefined,
    email: !isEmail(d.email) ? 'Please enter a valid email address.' : undefined,
    studentName: d.role === 'parent' && d.studentName.trim().length < 2 ? 'Please enter the student’s name.' : undefined,
    parentEmail: d.role === 'student' && d.under18 && !isEmail(d.parentEmail) ? 'Please enter a parent or guardian email.' : undefined,
    consent: !d.consent ? 'Please accept the Terms and Privacy Policy to continue.' : undefined,
  }
  const step4Valid = !Object.values(errors).some(Boolean)

  const canNext =
    step === 1 ? !!d.country : step === 2 ? !!d.startYear && d.needs.length > 0 : step === 3 ? !!d.day && !!d.slot : step4Valid

  async function next() {
    if (step === 4) {
      if (!step4Valid) {
        setShowErrors(true)
        return
      }
      setSubmitting(true)
      const profile: Profile = {
        country: d.country!,
        role: d.role,
        startYear: d.startYear!,
        needs: d.needs,
        day: d.day!,
        slot: d.slot!,
        name: d.name.trim(),
        email: d.email.trim(),
        studentName: d.role === 'parent' ? d.studentName.trim() : undefined,
        under18: d.role === 'student' && d.under18,
        parentEmail: d.role === 'student' && d.under18 ? d.parentEmail.trim() : undefined,
        partnerOffers: d.partnerOffers,
        createdAt: new Date().toISOString(),
      }
      const { bookingId } = await bookFreeCall(profile)
      store.saveProfile({ ...profile, bookingId })
      track('call_booked', { country: profile.country, needs: profile.needs.length, role: profile.role })
      setSubmitting(false)
      setStep(5)
      return
    }
    if (!canNext) return
    track('onboarding_step_completed', { step })
    setStep((s) => (s + 1) as Step)
  }

  const toggleNeed = (n: string) => set({ needs: d.needs.includes(n) ? d.needs.filter((x) => x !== n) : [...d.needs, n] })

  const summary = [
    { k: 'Country', v: c?.label ?? '—' },
    { k: 'Starting', v: d.startYear ?? '—' },
    { k: 'Help with', v: d.needs.length ? d.needs.join(', ') : '—' },
    { k: 'Free call', v: d.day && d.slot ? `${d.day}, ${d.slot}` : '—' },
  ]

  return (
    <main className="mx-auto w-full max-w-[1080px] px-6 pb-16 pt-8">
      {step < 5 && (
        <div className="mb-6">
          <div className="mb-2 flex justify-between text-sm text-muted">
            <span>
              Step {step} of 4 · {STEP_NAMES[step as 1 | 2 | 3 | 4]}
            </span>
            <span>About {TIME_LEFT[step as 1 | 2 | 3 | 4]} left</span>
          </div>
          <div className="h-2 overflow-hidden rounded-full bg-line" role="progressbar" aria-valuemin={0} aria-valuemax={4} aria-valuenow={step}>
            <div className="h-2 rounded-full bg-brand transition-all" style={{ width: `${step * 25}%` }} />
          </div>
        </div>
      )}

      <div className="flex flex-wrap items-start gap-6">
        <Card className="flex min-w-0 flex-[999_1_560px] flex-col gap-6 p-6 sm:p-8">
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
                    onClick={() => set({ country: code, needs: [], startYear: null, slot: null })}
                    className={`min-h-24 rounded-2xl border-2 p-4 text-left ${d.country === code ? 'border-brand bg-brand-soft' : 'border-line bg-white hover:border-[#98A2B3]'}`}
                  >
                    <strong className="block text-lg">{code === 'us' ? 'United States' : 'United Kingdom'}</strong>
                    <span className="text-sm text-muted">{code === 'us' ? 'US colleges · Common App' : 'UK universities · UCAS'}</span>
                  </button>
                ))}
                <div className="min-h-24 rounded-2xl border-2 border-dashed border-[#D0D5DD] bg-[#F9FAFB] p-4">
                  <strong className="block text-lg text-body">Germany</strong>
                  {store.germanyWaitlist ? (
                    <span className="text-sm font-semibold text-[#067647]">You are on the waitlist</span>
                  ) : (
                    <button
                      type="button"
                      className="min-h-8 text-sm font-semibold text-brand-dark"
                      onClick={async () => {
                        await joinGermanyWaitlist()
                        store.joinWaitlist()
                        track('germany_waitlist_joined')
                      }}
                    >
                      Coming soon · Join the waitlist
                    </button>
                  )}
                </div>
              </div>
              <div>
                <div className="mb-2.5 font-semibold">I am a…</div>
                <div className="flex flex-wrap gap-2.5">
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
                <p className="text-muted">Times are shown in {c.timeZoneLabel}.</p>
              </div>
              <div className="flex items-center gap-4 rounded-2xl border border-line bg-[#F9FAFB] p-4">
                <div className="flex h-16 w-16 flex-none items-center justify-center rounded-full bg-brand-soft text-[11px] text-muted">Photo</div>
                <div>
                  <div className="text-[13px] font-semibold text-[#067647]">Matched to you</div>
                  <strong>[Counsellor name]</strong>
                  <div className="text-sm text-muted">{c.counsellorLine}</div>
                </div>
              </div>
              <fieldset>
                <legend className="mb-2.5 font-semibold">Day</legend>
                <div className="flex flex-wrap gap-2.5">
                  {days.map((day) => (
                    <Choice key={day.iso} selected={d.day === day.label} onClick={() => set({ day: day.label })}>
                      {day.label}
                    </Choice>
                  ))}
                </div>
              </fieldset>
              <fieldset>
                <legend className="mb-2.5 font-semibold">Time ({c.timeZoneLabel})</legend>
                <div className="flex flex-wrap gap-2.5">
                  {c.slots.map((s) => (
                    <Choice key={s} selected={d.slot === s} onClick={() => set({ slot: s })}>
                      {s}
                    </Choice>
                  ))}
                </div>
              </fieldset>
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
                <p className="text-muted">No password. We email you a sign-in link.</p>
              </div>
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
                  <input type="checkbox" className="mt-0.5 h-5 w-5 flex-none accent-brand" checked={d.consent} onChange={(e) => set({ consent: e.target.checked })} />
                  <span>
                    I agree to the Terms and Privacy Policy. My data is handled under GDPR by a team based in India. (Required)
                  </span>
                </label>
                {showErrors && errors.consent && <span className="text-sm text-[#B42318]">{errors.consent}</span>}
                <label className="flex cursor-pointer items-start gap-2.5 text-muted">
                  <input type="checkbox" className="mt-0.5 h-5 w-5 flex-none accent-brand" checked={d.partnerOffers} onChange={(e) => set({ partnerOffers: e.target.checked })} />
                  <span>Send me partner offers, such as {c.code === 'uk' ? 'student accommodation' : 'student loan comparisons'}. We may earn a referral fee. (Optional)</span>
                </label>
              </div>
              <button type="submit" hidden />
            </form>
          )}

          {step === 5 && c && store.profile && (
            <div className="flex flex-col gap-5" aria-live="polite">
              <div className="flex h-14 w-14 items-center justify-center rounded-full bg-[#ECFDF3] text-[#067647]">
                <CheckIcon className="h-7 w-7" />
              </div>
              <div>
                <h1 ref={headingRef} tabIndex={-1} className="mb-1.5 text-[34px] font-bold outline-none">
                  You are booked
                </h1>
                <p className="text-muted">
                  Your free plan call is on {store.profile.day} at {store.profile.slot} ({c.timeZoneLabel}). We sent the details and a sign-in link to {store.profile.email}.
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
                <ButtonLink to="/dashboard">Go to my dashboard</ButtonLink>
                {/* TODO: generate a real .ics invite from the booking service */}
                <Button variant="secondary" onClick={() => setCalHint(true)}>
                  Add to calendar
                </Button>
              </div>
              {calHint && <p className="text-sm text-muted">A calendar invite is attached to your confirmation email.</p>}
            </div>
          )}

          {step < 5 && (
            <div className="flex items-center justify-between gap-3 border-t border-line pt-5">
              {step > 1 ? (
                <Button variant="ghost" className="px-1" onClick={() => setStep((s) => (s - 1) as Step)}>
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
                <span className="text-right font-semibold">{row.v}</span>
              </div>
            ))}
          </Card>
          <Card className="flex flex-col gap-2 p-6 text-sm text-body">
            <strong className="text-base text-ink">What you get for free</strong>
            <span>• A personal timeline with every deadline</span>
            <span>• A 20-minute call with a matched counsellor</span>
            <span>• Free tools, with your results saved</span>
            <span className="pt-1.5 text-muted">No card needed. Paid help is optional.</span>
          </Card>
        </aside>
      </div>
    </main>
  )
}
