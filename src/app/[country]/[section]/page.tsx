import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound, permanentRedirect } from 'next/navigation'
import { Breadcrumbs, CtaBand } from '@/components/CtaBand'
import { TrackLink } from '@/components/TrackLink'
import { WaitlistButton } from '@/components/WaitlistButton'
import { Card, CheckIcon, Container, JsonLd } from '@/components/ui'
import { MENU, findSection, sectionSlug } from '@/config/menu'
import { CONTENT, SITE_URL } from '@/config/site'
import { COUNTRIES, alternates, isCountry, itemHref, itemPath, loc, sectionPath } from '@/lib/i18n'

type Props = { params: Promise<{ country: string; section: string }> }

export const dynamicParams = true
export const generateStaticParams = ({ params }: { params: { country: string } }) =>
  isCountry(params.country) ? MENU.map((s) => ({ section: sectionSlug(s, params.country as 'us' | 'uk') })) : []

async function resolve(params: Props['params']) {
  const { country, section: slug } = await params
  if (!isCountry(country)) notFound()
  const section = findSection(slug)
  if (!section) notFound()
  // /us/counselling → /us/counseling (and the reverse).
  if (sectionSlug(section, country) !== slug) permanentRedirect(sectionPath(section, country))
  return { country, section }
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { country, section } = await resolve(params)
  const L = (s: string) => loc(s, country)
  const title = `${L(section.title)} for ${country === 'us' ? 'US college' : 'UK university'} applicants`
  return {
    title,
    description: L(section.intro),
    alternates: alternates({ us: sectionPath(section, 'us'), uk: sectionPath(section, 'uk') }, sectionPath(section, country)),
    openGraph: { title, description: L(section.intro), url: sectionPath(section, country) },
  }
}

export default async function SectionPage({ params }: Props) {
  const { country, section } = await resolve(params)
  const c = CONTENT[country]
  const L = (s: string) => loc(s, country)
  const items = section.items.filter((i) => i.countries.includes(country))
  const other = section.items.filter((i) => !i.countries.includes(country))
  const otherCountry = COUNTRIES.find((x) => x !== country)!
  const start = `/get-started?country=${country}`

  return (
    <main>
      <JsonLd
        data={{
          '@context': 'https://schema.org',
          '@type': 'BreadcrumbList',
          itemListElement: [
            { '@type': 'ListItem', position: 1, name: 'Home', item: `${SITE_URL}/${country}` },
            { '@type': 'ListItem', position: 2, name: L(section.title), item: `${SITE_URL}${sectionPath(section, country)}` },
          ],
        }}
      />
      <div className="border-b border-line bg-white">
        <Container className="py-12">
          <Breadcrumbs trail={[{ name: 'Home', href: `/${country}` }, { name: L(section.title) }]} />
          <h1 className="mb-3 text-4xl font-bold sm:text-[48px]">{L(section.title)}</h1>
          <p className="max-w-2xl text-lg text-muted">{L(section.intro)}</p>
          <p className="mt-4 text-sm text-muted">
            Showing options for <strong className="text-ink">{c.longLabel}</strong>. Use the USA / UK switch at the top to change.
          </p>
        </Container>
      </div>

      <Container className="py-12">
        <div className="grid gap-5 md:grid-cols-2">
          {items.map((it) => {
            const soon = it.status === 'soon'
            return (
              <Card key={it.slug} className="flex flex-col gap-3 p-6">
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="text-[22px] font-bold">
                    <Link href={itemPath(section, it, country)} className="text-ink hover:text-brand">
                      {L(it.label)}
                    </Link>
                  </h2>
                  {soon && <span className="rounded-full bg-[#FFF7ED] px-2.5 py-0.5 text-xs font-semibold text-[#9A3412]">Coming soon</span>}
                </div>
                <p className="text-body">{L(it.summary)}</p>
                <ul className="flex flex-col gap-1.5">
                  {it.points.map((p) => (
                    <li key={p} className="flex items-start gap-2 text-[15px] text-body">
                      <CheckIcon className="mt-1 h-4 w-4 flex-none text-[#067647]" />
                      {L(p)}
                    </li>
                  ))}
                </ul>
                {it.price?.[country] && <div className="font-semibold">{it.price[country]}</div>}
                {it.partnerNote && (
                  <p className="text-[13px] text-muted">
                    Partner offer: we may earn a referral fee. It never changes our advice.{' '}
                    <Link href="/partner-disclosure" className="underline">
                      How we make money
                    </Link>
                  </p>
                )}
                <div className="mt-auto flex flex-wrap items-center gap-x-4 gap-y-2 pt-2">
                  {soon ? (
                    <WaitlistButton item={it.slug} country={country} />
                  ) : (
                    <TrackLink href={start} props={{ where: 'section', item: it.slug }}>
                      Start with a free plan call
                    </TrackLink>
                  )}
                  <Link href={itemPath(section, it, country)} className="flex min-h-11 items-center text-sm font-semibold text-brand">
                    Learn more<span className="sr-only"> about {L(it.label)}</span> →
                  </Link>
                </div>
              </Card>
            )
          })}
        </div>
        {other.length > 0 && (
          <div className="mt-6 flex flex-wrap items-center gap-x-3 gap-y-2 rounded-2xl border border-line bg-white px-5 py-4 text-[15px]">
            <span className="text-muted">For {CONTENT[otherCountry].label} students:</span>
            {other.map((it) => (
              <Link key={it.slug} href={itemHref(section, it, country)} hrefLang={CONTENT[otherCountry].hreflang} className="font-semibold">
                {loc(it.label, otherCountry)}
              </Link>
            ))}
          </div>
        )}
      </Container>

      <Container className="pb-20">
        <CtaBand title="Not sure where to start?" text={L(`A free 20-minute call with a counsellor who knows ${c.systemName}.`)} href={start} />
      </Container>
    </main>
  )
}
