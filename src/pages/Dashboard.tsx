import { CONTENT } from '../config/site'
import { track } from '../lib/analytics'
import { useStore } from '../lib/store'
import { Button, ButtonLink, Card, Container } from '../components/ui'

export default function Dashboard() {
  const { profile, tasksDone, toggleTask, reset } = useStore()

  if (!profile) {
    return (
      <Container className="py-20">
        <Card className="mx-auto flex max-w-xl flex-col items-start gap-4 p-8">
          <h1 className="text-3xl font-bold">No plan yet</h1>
          <p className="text-muted">Answer four quick questions and book a free 20-minute call. Your plan will appear here.</p>
          <ButtonLink to="/get-started">Get my free plan</ButtonLink>
          {/* TODO: real sign-in with email magic link */}
        </Card>
      </Container>
    )
  }

  const c = CONTENT[profile.country]
  const plan = c.plans.find((p) => p.id === c.suggestedPlanId)!
  const done = c.tasks.filter((t) => tasksDone[t]).length
  const firstName = (profile.role === 'parent' ? profile.studentName : profile.name)?.split(' ')[0] || 'there'

  return (
    <Container className="pb-16 pt-8">
      <h1 className="mb-1 text-[34px] font-bold">
        Hi {profile.role === 'parent' ? profile.name.split(' ')[0] : firstName}, here is {profile.role === 'parent' ? `${firstName}’s` : 'your'} plan
      </h1>
      <p className="mb-7 text-muted">
        {c.label} · starting {profile.startYear} · {done} of {c.tasks.length} tasks done
      </p>

      <div className="flex flex-wrap items-start gap-6">
        <div className="flex min-w-0 flex-[999_1_560px] flex-col gap-5">
          <div className="flex flex-wrap items-center justify-between gap-5 rounded-2xl bg-ink p-6 text-white">
            <div className="flex items-center gap-4">
              <div className="flex h-14 w-14 flex-none items-center justify-center rounded-full bg-[#344054] text-[11px] text-[#D0D5DD]">Photo</div>
              <div>
                <div className="text-[13px] font-semibold text-[#A6F4C5]">Next: free plan call</div>
                <strong className="text-[19px]">
                  {profile.day}, {profile.slot} {c.timeZoneLabel}
                </strong>
                <div className="text-sm text-[#D0D5DD]">with [Counsellor name] · 20 minutes · video</div>
              </div>
            </div>
            <div className="flex flex-wrap gap-2.5">
              {/* TODO: video link from booking service */}
              <Button variant="inverse">Join call</Button>
              <Button variant="ghost" className="border border-[#475467] text-white hover:text-white">
                Reschedule
              </Button>
            </div>
          </div>

          <Card className="p-6">
            <h2 className="mb-1 text-[22px] font-bold">Your timeline</h2>
            <p className="mb-4 text-sm text-muted">Your counsellor will adjust these dates on your call.</p>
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
              {/* TODO: file upload to storage */}
              <Button variant="ghost" className="px-0 text-brand">
                Upload a draft
              </Button>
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
              {plan.desc} Typical market price: {plan.market}.
            </span>
            {/* TODO: Stripe checkout */}
            <Button onClick={() => track('plan_clicked', { plan: plan.id, where: 'dashboard' })}>Choose package</Button>
          </Card>

          <Card className="p-6">
            <strong className="mb-2 block">Messages</strong>
            <div className="rounded-xl bg-[#F9FAFB] px-3.5 py-3 text-sm text-body">
              [Counsellor name]: Looking forward to our call. Please bring {c.bringItem}.
            </div>
          </Card>

          <Card className="flex flex-col gap-3 p-6">
            <strong>Helpful extras</strong>
            {c.extras.map((x) => (
              <div key={x.name} className="rounded-xl border border-line p-3.5">
                <strong className="block text-[15px]">{x.name}</strong>
                <span className="text-sm text-muted">{x.desc}</span>
              </div>
            ))}
            <span className="text-[13px] text-muted">Partner offer: we may earn a referral fee if you sign up. It never changes our advice.</span>
          </Card>

          <button type="button" onClick={reset} className="min-h-11 self-start text-sm text-muted underline hover:text-ink">
            Reset demo (clear saved plan)
          </button>
        </aside>
      </div>
    </Container>
  )
}
