'use client'
import Link from 'next/link'
import { useState } from 'react'
import { AvatarPlaceholder, Button, ButtonLink, Card, CheckIcon, Container } from '@/components/ui'
import { CONTENT } from '@/config/site'
import { track } from '@/lib/analytics'
import { browserTimeZone, dayLabel, relativeDay, timeLabel, zoneName } from '@/lib/dates'
import { downloadIcs, icsFile } from '@/lib/ics'
import { loc } from '@/lib/i18n'
import { useStore, type Profile } from '@/lib/store'
import { getBrowserSupabase } from '@/lib/supabase/client'

interface Props {
  serverProfile: Profile | null
  serverTasks: Record<string, boolean> | null
  signedInEmail: string | null
}

export default function Dashboard({ serverProfile, serverTasks, signedInEmail }: Props) {
  const store = useStore()
  // Signed-in users see the booking and ticked tasks saved on the server; everyone else sees what is saved in this browser.
  const profile = serverProfile ?? store.profile
  const [remoteTasks, setRemoteTasks] = useState<Record<string, boolean> | null>(signedInEmail ? (serverTasks ?? {}) : null)
  const [saveError, setSaveError] = useState(false)
  const tasksDone = remoteTasks ?? store.tasksDone

  async function toggle(task: string) {
    const done = !tasksDone[task]
    track('task_toggled', { task, done })
    if (!remoteTasks) {
      store.toggleTask(task)
      return
    }
    setRemoteTasks((t) => ({ ...t, [task]: done })) // optimistic
    const sb = getBrowserSupabase()
    const { error } = sb ? await sb.from('task_progress').upsert({ task, done, updated_at: new Date().toISOString() }) : { error: true }
    if (error) {
      setRemoteTasks((t) => ({ ...t, [task]: !done }))
      setSaveError(true)
    } else setSaveError(false)
  }

  if (!profile && !store.hydrated) return <DashboardSkeleton />

  if (!profile) {
    return (
      <Container className="py-16 sm:py-24">
        <Card className="animate-rise mx-auto flex max-w-xl flex-col items-start gap-4 p-8">
          <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-soft text-2xl" aria-hidden="true">
            🗓️
          </span>
          <h1 className="text-3xl font-bold">No plan yet</h1>
          <p className="text-muted">
            {signedInEmail
              ? `You are signed in as ${signedInEmail}, but there is no booking for this email yet. Book a free call and your plan appears here.`
              : 'Answer four quick questions and book a free 20-minute call. Your plan will appear here.'}
          </p>
          <div className="flex flex-wrap gap-3">
            <ButtonLink href="/get-started">Get my free plan</ButtonLink>
            {!signedInEmail && (
              <ButtonLink href="/login" variant="secondary">
                Log in
              </ButtonLink>
            )}
          </div>
        </Card>
      </Container>
    )
  }

  const c = CONTENT[profile.country]
  const L = (s: string) => loc(s, profile.country)
  const tz = browserTimeZone()
  const plan = c.plans.find((p) => p.id === c.suggestedPlanId)!
  const done = c.tasks.filter((t) => tasksDone[t]).length
  const pct = Math.round((done / c.tasks.length) * 100)
  const firstName = (profile.role === 'parent' ? profile.studentName : profile.name)?.split(' ')[0] || 'there'
  const callPast = new Date(profile.startsAt).getTime() + 30 * 60000 < Date.now()
  const when = relativeDay(profile.startsAt, tz)

  const addToCalendar = () =>
    downloadIcs(
      'free-plan-call.ics',
      icsFile({
        uid: profile.bookingId ?? profile.createdAt,
        start: profile.startsAt,
        minutes: 20,
        title: 'Free plan call',
        description: L(`20-minute plan call with your counsellor. Please bring ${c.bringItem}.`),
        url: profile.meetingUrl,
      }),
    )

  return (
    <Container className="animate-rise pb-16 pt-8">
      <div className="mb-7 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="mb-1 text-[30px] font-bold sm:text-[34px]">
            Hi {profile.role === 'parent' ? profile.name.split(' ')[0] : firstName}, here is {profile.role === 'parent' ? `${firstName}’s` : 'your'} plan
          </h1>
          <p className="text-muted">
            {c.label} · starting {profile.startYear}
            {signedInEmail ? ` · signed in as ${signedInEmail}` : ''}
          </p>
        </div>
        {!signedInEmail && (
          <Link href="/login?next=/dashboard" className="text-sm font-semibold text-brand hover:underline">
            Log in to see your plan on any device →
          </Link>
        )}
      </div>

      <div className="flex flex-wrap items-start gap-6">
        <div className="flex min-w-0 flex-[999_1_560px] flex-col gap-5">
          {/* Next call */}
          <div className="flex flex-wrap items-center justify-between gap-5 rounded-2xl bg-ink p-6 text-white">
            <div className="flex items-center gap-4">
              <AvatarPlaceholder size={56} dark />
              <div>
                <div className="text-[13px] font-semibold text-[#A6F4C5]">
                  {callPast ? 'Your free plan call' : `Next: free plan call · ${when}`}
                </div>
                <strong className="text-[19px]">
                  {dayLabel(profile.startsAt, tz)}, {timeLabel(profile.startsAt, tz)}
                </strong>
                <div className="text-sm text-[#D0D5DD]">
                  {zoneName(tz)} · with {L('[Counsellor name]')} · 20 min video{profile.demo ? ' · demo booking' : ''}
                </div>
              </div>
            </div>
            <div className="flex flex-wrap gap-2.5">
              {profile.meetingUrl && (
                <a href={profile.meetingUrl} target="_blank" rel="noreferrer" className="press inline-flex min-h-11 items-center rounded-xl bg-white px-5 font-semibold text-ink hover:bg-brand-soft">
                  Join call
                </a>
              )}
              {!callPast && (
                <button type="button" onClick={addToCalendar} className="press inline-flex min-h-11 items-center rounded-xl border border-[#475467] px-4 font-semibold text-white hover:border-white">
                  Add to calendar
                </button>
              )}
              {profile.rescheduleUrl && !callPast && (
                <a href={profile.rescheduleUrl} target="_blank" rel="noreferrer" className="press inline-flex min-h-11 items-center rounded-xl px-3 font-semibold text-[#D0D5DD] underline hover:text-white">
                  Reschedule
                </a>
              )}
            </div>
          </div>

          {/* Tasks */}
          <Card className="p-6">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
              <h2 className="text-[22px] font-bold">This week</h2>
              <span className="text-sm font-semibold text-muted">
                {done} of {c.tasks.length} tasks done
              </span>
            </div>
            <div className="mb-3 h-2 overflow-hidden rounded-full bg-line" role="progressbar" aria-label="Tasks done" aria-valuemin={0} aria-valuemax={c.tasks.length} aria-valuenow={done}>
              <div className="h-2 rounded-full bg-[#12B76A] transition-all duration-500" style={{ width: `${pct}%` }} />
            </div>
            {c.tasks.map((t) => {
              const checked = !!tasksDone[t]
              return (
                <label key={t} className="group flex min-h-12 cursor-pointer items-center gap-3 rounded-xl border-t border-[#F2F4F7] px-1 py-2.5 hover:bg-ground">
                  <span className="relative flex h-6 w-6 flex-none">
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => toggle(t)}
                      className="h-6 w-6 cursor-pointer appearance-none rounded-lg border-2 border-[#D0D5DD] bg-white transition-colors checked:border-[#12B76A] checked:bg-[#12B76A] group-hover:border-[#98A2B3] checked:group-hover:border-[#12B76A]"
                    />
                    {checked && <CheckIcon className="animate-pop pointer-events-none absolute inset-1 h-4 w-4 text-white" />}
                  </span>
                  <span className={`transition-colors ${checked ? 'text-[#667085] line-through' : ''}`}>{t}</span>
                </label>
              )
            })}
            {done === c.tasks.length && <p className="animate-rise mt-3 rounded-xl bg-[#ECFDF3] px-4 py-3 text-sm font-semibold text-[#067647]">All done for this week. Nice work!</p>}
            {saveError && (
              <p role="alert" className="mt-3 text-sm text-[#B42318]">
                We could not save that. Check your connection and try again.
              </p>
            )}
            {!signedInEmail && <p className="mt-3 text-sm text-muted">Ticks are saved in this browser. Log in to keep them on every device.</p>}
          </Card>

          {/* Timeline */}
          <Card className="p-6">
            <h2 className="mb-1 text-[22px] font-bold">Your timeline</h2>
            <p className="mb-4 text-sm text-muted">{L('Your counsellor will adjust these dates on your call.')}</p>
            <ol className="relative">
              {c.timeline.map((m, i) => (
                <li key={m.title} className="relative flex gap-4 pb-5 last:pb-0">
                  <span className="relative flex flex-col items-center" aria-hidden="true">
                    <span className={`mt-1.5 h-3 w-3 rounded-full ${i === 0 ? 'bg-brand ring-4 ring-brand-soft' : 'border-2 border-[#D0D5DD] bg-white'}`} />
                    {i < c.timeline.length - 1 && <span className="mt-1 w-px flex-1 bg-line" />}
                  </span>
                  <div className="flex flex-wrap gap-x-4 gap-y-0.5">
                    <span className="w-[120px] flex-none text-sm font-semibold text-brand-dark">{m.when}</span>
                    <div>
                      <div className="font-semibold">{m.title}</div>
                      <div className="text-sm text-muted">{m.note}</div>
                    </div>
                  </div>
                </li>
              ))}
            </ol>
          </Card>

          {/* Essays */}
          <Card className="p-6">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
              <h2 className="text-[22px] font-bold">{c.essaysTitle}</h2>
              {/* TODO: file upload to Supabase Storage */}
              <span className="text-sm text-muted">Uploads open after your first call</span>
            </div>
            {c.essays.map((e) => (
              <div key={e.name} className="flex flex-wrap justify-between gap-3 border-t border-[#F2F4F7] py-3">
                <div>
                  <div className="font-semibold">{e.name}</div>
                  <div className="text-sm text-muted">{e.detail}</div>
                </div>
                <span className="self-center rounded-full bg-[#F2F4F7] px-2.5 py-1 text-[13px] font-semibold text-body">Not started</span>
              </div>
            ))}
            <p className="mt-3 text-sm text-muted">We coach and comment. Every word in your essays stays yours.</p>
          </Card>
        </div>

        <aside className="flex flex-[1_1_300px] flex-col gap-5">
          <Card className="flex flex-col gap-2.5 border-2 border-brand p-6">
            <span className="text-[13px] font-bold text-brand-dark">Suggested for you</span>
            <strong className="text-xl">{plan.name}</strong>
            <div className="font-display text-[34px] font-bold leading-none">{plan.price}</div>
            <span className="text-sm text-muted">
              {L(plan.desc)} Typical market price: {plan.market}.
            </span>
            {/* TODO: Stripe Checkout */}
            <Button onClick={() => track('plan_clicked', { plan: plan.id, where: 'dashboard' })}>Choose package</Button>
            <span className="text-xs text-muted">You can decide after your free call.</span>
          </Card>

          <Card className="p-6">
            <strong className="mb-2 block">Messages</strong>
            <div className="flex gap-3">
              <AvatarPlaceholder size={32} />
              <div className="rounded-2xl rounded-tl-sm bg-[#F2F4F7] px-3.5 py-3 text-sm text-body">
                <span className="mb-0.5 block text-xs font-semibold text-muted">{L('[Counsellor name]')}</span>
                Looking forward to our call. Please bring {c.bringItem}.
              </div>
            </div>
          </Card>

          {profile.partnerOffers ? (
            <Card className="flex flex-col gap-3 p-6">
              <strong>Helpful extras</strong>
              {c.extras.map((x) => (
                <div key={x.name} className="rounded-xl border border-line p-3.5">
                  <strong className="block text-[15px]">{x.name}</strong>
                  <span className="text-sm text-muted">{x.desc}</span>
                </div>
              ))}
              <span className="text-[13px] text-muted">
                Partner offer: we may earn a referral fee if you sign up. It never changes our advice.{' '}
                <Link href="/partner-disclosure" className="underline">
                  Details
                </Link>
              </span>
            </Card>
          ) : (
            <p className="px-1 text-sm text-muted">Partner offers are off. You chose not to receive them.</p>
          )}

          {!serverProfile && (
            <button type="button" onClick={store.reset} className="min-h-11 self-start px-1 text-sm text-muted underline hover:text-ink">
              Clear the plan saved in this browser
            </button>
          )}
        </aside>
      </div>
    </Container>
  )
}

export function DashboardSkeleton() {
  return (
    <Container className="pb-16 pt-8" aria-busy="true">
      <span className="sr-only">Loading your plan…</span>
      <div className="skeleton mb-3 h-10 w-80 max-w-full" />
      <div className="skeleton mb-8 h-5 w-56" />
      <div className="flex flex-wrap gap-6">
        <div className="flex flex-[999_1_560px] flex-col gap-5">
          <div className="skeleton h-28" />
          <div className="skeleton h-64" />
        </div>
        <div className="flex flex-[1_1_300px] flex-col gap-5">
          <div className="skeleton h-56" />
          <div className="skeleton h-28" />
        </div>
      </div>
    </Container>
  )
}
