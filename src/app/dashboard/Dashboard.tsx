'use client'
import { Button, ButtonLink, Card, Container } from '@/components/ui'
import { CONTENT } from '@/config/site'
import { track } from '@/lib/analytics'
import { browserTimeZone, dayLabel, timeLabel, zoneName } from '@/lib/dates'
import { loc } from '@/lib/i18n'
import { useStore, type Profile } from '@/lib/store'

export default function Dashboard({ serverProfile, signedInEmail }: { serverProfile: Profile | null; signedInEmail: string | null }) {
  const { profile: localProfile, tasksDone, toggleTask, reset, hydrated } = useStore()
  // Signed-in users see the booking saved on the server; everyone else sees the plan saved in this browser.
  const profile = serverProfile ?? localProfile

  if (!profile && !hydrated) return <Container className="py-20">{null}</Container>

  if (!profile) {
    return (
      <Container className="py-20">
        <Card className="mx-auto flex max-w-xl flex-col items-start gap-4 p-8">
          <h1 className="text-3xl font-bold">No plan yet</h1>
          <p className="text-muted">
            {signedInEmail
              ? `You are signed in as ${signedInEmail}, but we have no booking for this email yet.`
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
  const firstName = (profile.role === 'parent' ? profile.studentName : profile.name)?.split(' ')[0] || 'there'
  const callPast = new Date(profile.startsAt).getTime() + 30 * 60000 < Date.now()

  return (
    <Container className="pb-16 pt-8">
      <div className="mb-7 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="mb-1 text-[34px] font-bold">
            Hi {profile.role === 'parent' ? profile.name.split(' ')[0] : firstName}, here is {profile.role === 'parent' ? `${firstName}’s` : 'your'} plan
          </h1>
          <p className="text-muted">
            {c.label} · starting {profile.startYear} · {done} of {c.tasks.length} tasks done
          </p>
        </div>
        {signedInEmail && (
          <form action="/auth/signout" method="post" className="flex items-center gap-3 text-sm text-muted">
            <span>Signed in as {signedInEmail}</span>
            <button type="submit" className="min-h-11 font-semibold text-body underline hover:text-ink">
              Sign out
            </button>
          </form>
        )}
      </div>

      <div className="flex flex-wrap items-start gap-6">
        <div className="flex min-w-0 flex-[999_1_560px] flex-col gap-5">
          <div className="flex flex-wrap items-center justify-between gap-5 rounded-2xl bg-ink p-6 text-white">
            <div className="flex items-center gap-4">
              <div className="flex h-14 w-14 flex-none items-center justify-center rounded-full bg-[#344054] text-[11px] text-[#D0D5DD]">Photo</div>
              <div>
                <div className="text-[13px] font-semibold text-[#A6F4C5]">{callPast ? 'Your free plan call' : 'Next: free plan call'}</div>
                <strong className="text-[19px]">
                  {dayLabel(profile.startsAt, tz)}, {timeLabel(profile.startsAt, tz)} {zoneName(tz)}
                </strong>
                <div className="text-sm text-[#D0D5DD]">
                  with {L('[Counsellor name]')} · 20 minutes · video{profile.demo ? ' · demo booking' : ''}
                </div>
              </div>
            </div>
            <div className="flex flex-wrap gap-2.5">
              {profile.meetingUrl ? (
                <a href={profile.meetingUrl} target="_blank" rel="noreferrer" className="inline-flex min-h-11 items-center rounded-xl bg-white px-5 font-semibold text-ink hover:bg-brand-soft">
                  Join call
                </a>
              ) : (
                <span className="inline-flex min-h-11 items-center text-sm text-[#D0D5DD]">The video link is in your confirmation email</span>
              )}
              {profile.rescheduleUrl && (
                <a href={profile.rescheduleUrl} target="_blank" rel="noreferrer" className="inline-flex min-h-11 items-center rounded-xl border border-[#475467] px-5 font-semibold text-white">
                  Reschedule
                </a>
              )}
            </div>
          </div>

          <Card className="p-6">
            <h2 className="mb-1 text-[22px] font-bold">Your timeline</h2>
            <p className="mb-4 text-sm text-muted">{L('Your counsellor will adjust these dates on your call.')}</p>
            <ol>
              {c.timeline.map((m) => (
                <li key={m.title} className="flex flex-wrap items-start gap-x-4 gap-y-1 border-t border-[#F2F4F7] py-3">
                  <span className="w-[132px] flex-none text-sm font-semibold text-brand-dark">{m.when}</span>
                  <div>
                    <div className="font-semibold">{m.title}</div>
                    <div className="text-sm text-muted">{m.note}</div>
                  </div>
                </li>
              ))}
            </ol>
          </Card>

          <Card className="p-6">
            <h2 className="mb-3 text-[22px] font-bold">This week</h2>
            {/* TODO: save task progress to the database for signed-in users (it is kept in this browser for now) */}
            {c.tasks.map((t) => (
              <label key={t} className="flex min-h-11 cursor-pointer items-center gap-3 border-t border-[#F2F4F7] py-2.5">
                <input
                  type="checkbox"
                  className="h-5 w-5 accent-brand"
                  checked={!!tasksDone[t]}
                  onChange={() => {
                    toggleTask(t)
                    track('task_toggled', { task: t, done: !tasksDone[t] })
                  }}
                />
                <span className={tasksDone[t] ? 'text-[#667085] line-through' : ''}>{t}</span>
              </label>
            ))}
          </Card>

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
          </Card>

          <Card className="p-6">
            <strong className="mb-2 block">Messages</strong>
            <div className="rounded-xl bg-[#F9FAFB] px-3.5 py-3 text-sm text-body">
              {L('[Counsellor name]')}: Looking forward to our call. Please bring {c.bringItem}.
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
                <a href="/partner-disclosure" className="underline">
                  Details
                </a>
              </span>
            </Card>
          ) : (
            <Card className="p-6 text-sm text-muted">Partner offers are off. You chose not to receive them.</Card>
          )}

          {!serverProfile && (
            <button type="button" onClick={reset} className="min-h-11 self-start text-sm text-muted underline hover:text-ink">
              Clear the plan saved in this browser
            </button>
          )}
        </aside>
      </div>
    </Container>
  )
}
