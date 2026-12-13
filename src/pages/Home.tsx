import { Link } from 'react-router-dom'
import { MENU } from '../config/menu'
import { FAQ } from '../config/site'
import { track } from '../lib/analytics'
import { useStore } from '../lib/store'
import { useScrollTo } from '../components/Header'
import { Button, ButtonLink, Card, Container } from '../components/ui'

const TRUST = [
  { t: 'Prices on the website', d: 'No sales call needed to know the cost' },
  { t: 'US- & UK-educated counsellors', d: 'Named experts with real profiles' },
  { t: 'We coach, we never ghostwrite', d: 'Your words, made stronger' },
  { t: 'First session refund', d: 'Not useful? Full refund, no questions' },
]

function SectionHead({ title, sub }: { title: string; sub: string }) {
  return (
    <div className="mb-8">
      <h2 className="mb-2 text-3xl font-bold sm:text-[38px]">{title}</h2>
      <p className="max-w-3xl text-lg text-muted">{sub}</p>
    </div>
  )
}

export default function Home() {
  const { content: c } = useStore()
  const scrollTo = useScrollTo()
  const cta = (where: string) => () => track('cta_clicked', { where, country: c.code })

  return (
    <main>
      {/* Hero */}
      <Container className="grid items-center gap-12 py-14 md:grid-cols-2 md:py-20">
        <div className="flex flex-col gap-5">
          <span className="self-start rounded-full bg-brand-soft px-3 py-1.5 text-sm font-semibold text-brand-dark">{c.eyebrow}</span>
          <h1 className="text-4xl font-bold leading-[1.05] sm:text-[56px]">Expert admissions help at a third of the usual price</h1>
          <p className="max-w-[540px] text-lg text-muted sm:text-[19px]">{c.heroSub}</p>
          <div className="flex flex-wrap gap-3">
            <ButtonLink to="/get-started" onClick={cta('hero')} className="px-6 py-4 text-[17px]">
              Get my free plan — 2 minutes
            </ButtonLink>
            <Button variant="secondary" onClick={() => scrollTo('pricing')} className="px-6 py-4 text-[17px]">
              See prices
            </Button>
          </div>
          <p className="text-sm text-muted">Free 20-minute plan call · No card needed · Prices published below</p>
        </div>
        <Card className="flex flex-col gap-1 p-7 shadow-[0_12px_32px_rgba(16,24,40,.08)]">
          <div className="mb-3 flex items-center justify-between">
            <strong className="text-lg">Your admissions plan</strong>
            <span className="whitespace-nowrap rounded-full bg-[#ECFDF3] px-2.5 py-1 text-[13px] font-semibold text-[#067647]">Free call included</span>
          </div>
          {c.previewSteps.map((s, i) => (
            <div key={s.title} className="flex items-start gap-3.5 border-t border-[#F2F4F7] py-3">
              <span className="flex h-7 w-7 flex-none items-center justify-center rounded-full bg-brand-soft text-[13px] font-bold text-brand-dark">{i + 1}</span>
              <div>
                <div className="font-semibold">{s.title}</div>
                <div className="text-sm text-muted">{s.when}</div>
              </div>
            </div>
          ))}
        </Card>
      </Container>

      {/* Trust strip */}
      <div className="border-y border-line bg-white">
        <Container className="grid gap-5 py-7 text-[15px] sm:grid-cols-2 lg:grid-cols-4">
          {TRUST.map((x) => (
            <div key={x.t}>
              <strong className="block">{x.t}</strong>
              <span className="text-muted">{x.d}</span>
            </div>
          ))}
        </Container>
      </div>

      {/* How it works */}
      <section id="how" className="scroll-mt-24">
        <Container className="py-20">
          <SectionHead title="How it works" sub="Three steps. You can stop after step 2 and keep the plan for free." />
          <div className="grid gap-5 md:grid-cols-3">
            {[
              ['Tell us your goals', 'Country, start year and what you need help with. Takes about two minutes.'],
              ['Free 20-minute plan call', `A counsellor who knows ${c.systemName} builds your personal timeline with you.`],
              ['Pick help only if you need it', 'Choose a package below, or keep using your plan and our free tools.'],
            ].map(([t, d], i) => (
              <Card key={t} className="p-6">
                <div className="font-display text-3xl font-bold text-brand">{i + 1}</div>
                <h3 className="my-2 text-[21px] font-bold">{t}</h3>
                <p className="text-muted">{d}</p>
              </Card>
            ))}
          </div>
        </Container>
      </section>

      {/* What we help with */}
      <section id="services" className="scroll-mt-24">
        <Container className="pb-6">
          <SectionHead title="Everything you need to apply" sub={`Pick what you need. Everything here is set up for students applying in ${c.longLabel}.`} />
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
            {MENU.map((s) => {
              const n = s.items.filter((i) => i.countries.includes(c.code)).length
              return (
                <Link key={s.slug} to={`/${s.slug}`} className="flex flex-col gap-2 rounded-2xl border border-line bg-white p-5 text-ink hover:border-brand">
                  <strong className="text-lg">{s.title}</strong>
                  <span className="text-sm text-muted">{s.intro}</span>
                  <span className="mt-auto pt-2 text-sm font-semibold text-brand">{n} options →</span>
                </Link>
              )
            })}
          </div>
        </Container>
      </section>

      {/* Pricing */}
      <section id="pricing" className="scroll-mt-24">
        <Container className="py-14">
          <SectionHead title="Simple, published prices" sub={`Showing prices for ${c.longLabel}. Switch country at the top of the page.`} />
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {c.plans.map((p) => (
              <Card key={p.id} className={`flex flex-col gap-3 p-6 ${p.featured ? 'border-2 border-brand' : ''}`}>
                {p.featured && <span className="self-start rounded-full bg-brand px-2.5 py-1 text-xs font-bold text-white">Recommended</span>}
                <h3 className="text-xl font-bold">{p.name}</h3>
                <div className="font-display text-[40px] font-bold leading-none">{p.price}</div>
                <div className="text-sm text-muted">Typical market price: {p.market}</div>
                <p className="text-body">{p.desc}</p>
                <ButtonLink
                  to="/get-started"
                  variant={p.featured ? 'primary' : 'secondary'}
                  className="mt-auto"
                  onClick={() => track('plan_clicked', { plan: p.id })}
                >
                  Start with a free call
                </ButtonLink>
              </Card>
            ))}
          </div>
          <div className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#FED7AA] bg-[#FFF7ED] px-5 py-4">
            <span>
              <strong>{c.seasonal.title}</strong> <span className="text-[#7C2D12]">{c.seasonal.text}</span>
            </span>
            <ButtonLink to="/get-started" variant="ghost" className="px-0 text-[#9A3412]">
              Reserve a spot →
            </ButtonLink>
          </div>
        </Container>
      </section>

      {/* Free tools */}
      <section id="tools" className="scroll-mt-24">
        <Container className="py-14">
          <SectionHead title="Free tools" sub="Use them without an account. Save your results with a free plan." />
          <div className="grid gap-5 md:grid-cols-3">
            {c.tools.map((t) => (
              // TODO: each tool becomes its own SEO page
              <Card key={t.name} className="flex flex-col gap-2 p-6">
                <strong className="text-[19px]">{t.name}</strong>
                <span className="text-muted">{t.desc}</span>
                <Link to="/free-tools" className="mt-1 text-sm font-semibold text-brand">
                  Learn more →
                </Link>
              </Card>
            ))}
          </div>
        </Container>
      </section>

      {/* Team */}
      <section id="team" className="scroll-mt-24">
        <Container className="py-14">
          <SectionHead
            title="Who you will work with"
            sub="Our counsellors are based in India and studied at universities in the US and UK. That is how we keep prices low. Sessions run in your evening, and written feedback comes back within 48 hours."
          />
          <div className="grid gap-5 md:grid-cols-3">
            {[
              'Studied at [US university] · US essays and college lists',
              'Studied at [UK university] · UCAS and personal statements',
              'Studied at [University] · Interviews and test prep',
            ].map((line) => (
              <Card key={line} className="flex flex-col gap-2.5 p-5">
                {/* TODO: real counsellor photo */}
                <div className="flex aspect-[4/3] w-full items-center justify-center rounded-xl bg-brand-soft text-sm text-muted">Counsellor photo</div>
                <strong className="text-lg">[Counsellor name]</strong>
                <span className="text-muted">{line}</span>
              </Card>
            ))}
          </div>
          <div className="mt-6 rounded-2xl border border-dashed border-[#D0D5DD] bg-white p-6 text-center text-muted">
            [Verified Trustpilot reviews appear here once the first students finish]
          </div>
        </Container>
      </section>

      {/* FAQ */}
      <section id="faq" className="scroll-mt-24">
        <div className="mx-auto max-w-[900px] px-6 py-14">
          <h2 className="mb-6 text-3xl font-bold sm:text-[38px]">Questions families ask</h2>
          <div className="flex flex-col gap-3">
            {FAQ(c).map((f) => (
              <details key={f.q} className="group rounded-xl border border-line bg-white px-5 py-4">
                <summary className="cursor-pointer list-none font-semibold marker:hidden">
                  <span className="flex items-center justify-between gap-4">
                    {f.q}
                    <span aria-hidden="true" className="text-muted transition-transform group-open:rotate-45">+</span>
                  </span>
                </summary>
                <p className="mt-3 text-muted">{f.a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      {/* Final CTA */}
      <Container className="pb-20 pt-6">
        <div className="flex flex-wrap items-center justify-between gap-6 rounded-3xl bg-ink p-8 text-white sm:p-12">
          <div>
            <h2 className="mb-2 text-3xl font-bold">Know your next step in 20 minutes</h2>
            <p className="text-[17px] text-[#D0D5DD]">Free plan call with a counsellor who knows {c.systemName}.</p>
          </div>
          <ButtonLink to="/get-started" variant="inverse" onClick={cta('footer_band')} className="px-6 py-4 text-[17px]">
            Get my free plan
          </ButtonLink>
        </div>
      </Container>
    </main>
  )
}
