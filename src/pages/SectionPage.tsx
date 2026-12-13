import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { findSection, type MenuItem } from '../config/menu'
import { CONTENT } from '../config/site'
import { track } from '../lib/analytics'
import { useStore } from '../lib/store'
import { Button, ButtonLink, Card, CheckIcon, Container } from '../components/ui'

function ItemCard({ item, highlighted }: { item: MenuItem; highlighted: boolean }) {
  const { country } = useStore()
  const [onList, setOnList] = useState(false)
  const soon = item.status === 'soon'
  return (
    <Card className={`flex scroll-mt-28 flex-col gap-3 p-6 ${highlighted ? 'border-2 border-brand shadow-[0_12px_32px_rgba(47,84,235,.12)]' : ''}`}>
      <div id={item.slug} className="flex flex-wrap items-center gap-2">
        <h2 className="text-[22px] font-bold">{item.label}</h2>
        {soon && <span className="rounded-full bg-[#FFF7ED] px-2.5 py-0.5 text-xs font-semibold text-[#9A3412]">Coming soon</span>}
      </div>
      <p className="text-body">{item.summary}</p>
      <ul className="flex flex-col gap-1.5">
        {item.points.map((p) => (
          <li key={p} className="flex items-start gap-2 text-[15px] text-body">
            <CheckIcon className="mt-1 h-4 w-4 flex-none text-[#067647]" />
            {p}
          </li>
        ))}
      </ul>
      {item.price?.[country] && <div className="font-semibold">{item.price[country]}</div>}
      {item.partnerNote && <p className="text-[13px] text-muted">Partner offer: we may earn a referral fee. It never changes our advice.</p>}
      <div className="mt-auto pt-2">
        {soon ? (
          onList ? (
            <span className="inline-flex min-h-11 items-center font-semibold text-[#067647]">You are on the list. We will email you at launch.</span>
          ) : (
            // TODO: save waitlist signup with the user's email
            <Button
              variant="secondary"
              onClick={() => {
                setOnList(true)
                track('cta_clicked', { where: 'waitlist', item: item.slug })
              }}
            >
              Tell me when it launches
            </Button>
          )
        ) : (
          <ButtonLink to="/get-started" onClick={() => track('cta_clicked', { where: 'section', item: item.slug })}>
            Start with a free plan call
          </ButtonLink>
        )}
      </div>
    </Card>
  )
}

export default function SectionPage() {
  const { section: sectionSlug, item: itemSlug } = useParams()
  const { country, setCountry } = useStore()
  const section = findSection(sectionSlug)
  const target = section?.items.find((i) => i.slug === itemSlug)

  // Opening a UK-only item while viewing US prices (or the reverse) switches the country.
  useEffect(() => {
    if (target && !target.countries.includes(country)) setCountry(target.countries[0])
  }, [target, country, setCountry])

  useEffect(() => {
    if (!itemSlug) return
    const t = setTimeout(() => document.getElementById(itemSlug)?.closest('.scroll-mt-28')?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 60)
    return () => clearTimeout(t)
  }, [itemSlug, sectionSlug])

  if (!section) {
    return (
      <Container className="py-24">
        <h1 className="mb-3 text-3xl font-bold">Page not found</h1>
        <ButtonLink to="/">Back to home</ButtonLink>
      </Container>
    )
  }

  const c = CONTENT[country]
  const items = section.items.filter((i) => i.countries.includes(country))
  const other = section.items.filter((i) => !i.countries.includes(country))
  const otherCountry = country === 'us' ? 'uk' : 'us'

  return (
    <main>
      <div className="border-b border-line bg-white">
        <Container className="py-12">
          <nav aria-label="Breadcrumb" className="mb-4 text-sm text-muted">
            <Link to="/" className="text-muted hover:text-ink">
              Home
            </Link>{' '}
            / <span className="text-ink">{section.title}</span>
          </nav>
          <h1 className="mb-3 text-4xl font-bold sm:text-[48px]">{section.title}</h1>
          <p className="max-w-2xl text-lg text-muted">{section.intro}</p>
          <p className="mt-4 text-sm text-muted">
            Showing options for <strong className="text-ink">{c.longLabel}</strong>. Use the USA / UK switch at the top to change.
          </p>
        </Container>
      </div>

      <Container className="py-12">
        <div className="grid gap-5 md:grid-cols-2">
          {items.map((it) => (
            <ItemCard key={it.slug} item={it} highlighted={it.slug === itemSlug} />
          ))}
        </div>
        {other.length > 0 && (
          <div className="mt-6 flex flex-wrap items-center gap-x-3 gap-y-2 rounded-2xl border border-line bg-white px-5 py-4 text-[15px]">
            <span className="text-muted">For {CONTENT[otherCountry].label} students:</span>
            {other.map((it) => (
              <Link key={it.slug} to={`/${section.slug}/${it.slug}`} className="font-semibold">
                {it.label}
              </Link>
            ))}
          </div>
        )}
      </Container>

      <Container className="pb-20">
        <div className="flex flex-wrap items-center justify-between gap-6 rounded-3xl bg-ink p-8 text-white sm:p-12">
          <div>
            <h2 className="mb-2 text-3xl font-bold">Not sure where to start?</h2>
            <p className="text-[17px] text-[#D0D5DD]">A free 20-minute call with a counsellor who knows {c.systemName}.</p>
          </div>
          <ButtonLink to="/get-started" variant="inverse" className="px-6 py-4 text-[17px]">
            Get my free plan
          </ButtonLink>
        </div>
      </Container>
    </main>
  )
}
