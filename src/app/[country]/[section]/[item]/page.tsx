import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound, permanentRedirect } from 'next/navigation'
import { Breadcrumbs, CtaBand } from '@/components/CtaBand'
import { TrackLink } from '@/components/TrackLink'
import { WaitlistButton } from '@/components/WaitlistButton'
import { Card, CheckIcon, Container, JsonLd } from '@/components/ui'
import { MENU, findSection, sectionSlug } from '@/config/menu'
import { BRAND, CONTENT, FAQ, SITE_URL } from '@/config/site'
import { alternates, isCountry, itemPath, loc, sectionPath } from '@/lib/i18n'

type Props = { params: Promise<{ country: string; section: string; item: string }> }

export const dynamicParams = true
// Receives only { country } (the section's generator lives in its page, not a layout), so it returns section + item.
export const generateStaticParams = ({ params }: { params: { country: string } }) => {
  const c = params.country
  if (!isCountry(c)) return []
  return MENU.flatMap((s) => s.items.filter((it) => it.countries.includes(c)).map((it) => ({ section: sectionSlug(s, c), item: it.slug })))
}

async function resolve(params: Props['params']) {
  const { country, section: slug, item: itemSlug } = await params
  if (!isCountry(country)) notFound()
  const section = findSection(slug)
  const item = section?.items.find((i) => i.slug === itemSlug)
  if (!section || !item) notFound()
  // A UK-only page opened under /us (or the reverse) moves to the country that offers it.
  const home = item.countries.includes(country) ? country : item.countries[0]
  if (home !== country || sectionSlug(section, country) !== slug) permanentRedirect(itemPath(section, item, home))
  return { country, section, item }
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { country, section, item } = await resolve(params)
  const L = (s: string) => loc(s, country)
  const both = item.countries.length > 1
  const title = both ? `${L(item.label)} for ${country === 'us' ? 'US' : 'UK'} applicants` : L(item.label)
  return {
    title,
    description: L(item.summary),
    alternates: alternates(both ? { us: itemPath(section, item, 'us'), uk: itemPath(section, item, 'uk') } : {}, itemPath(section, item, country)),
    openGraph: { title, description: L(item.summary), url: itemPath(section, item, country) },
  }
}

export default async function ItemPage({ params }: Props) {
  const { country, section, item } = await resolve(params)
  const c = CONTENT[country]
  const L = (s: string) => loc(s, country)
  const soon = item.status === 'soon'
  const start = `/get-started?country=${country}`
  const related = section.items.filter((i) => i.slug !== item.slug && i.countries.includes(country)).slice(0, 3)
  const faq = FAQ(c).map((f) => ({ q: L(f.q), a: L(f.a) }))
  const url = `${SITE_URL}${itemPath(section, item, country)}`

  return (
    <main>
      <JsonLd
        data={{
          '@context': 'https://schema.org',
          '@graph': [
            {
              '@type': 'BreadcrumbList',
              itemListElement: [
                { '@type': 'ListItem', position: 1, name: 'Home', item: `${SITE_URL}/${country}` },
                { '@type': 'ListItem', position: 2, name: L(section.title), item: `${SITE_URL}${sectionPath(section, country)}` },
                { '@type': 'ListItem', position: 3, name: L(item.label), item: url },
              ],
            },
            {
              '@type': 'Service',
              name: L(item.label),
              description: L(item.summary),
              url,
              areaServed: country === 'us' ? 'US' : 'GB',
              provider: { '@type': 'Organization', name: BRAND.name, url: SITE_URL },
            },
          ],
        }}
      />
      <div className="border-b border-line bg-white">
        <Container className="py-12">
          <Breadcrumbs trail={[{ name: 'Home', href: `/${country}` }, { name: L(section.title), href: sectionPath(section, country) }, { name: L(item.label) }]} />
          <div className="mb-3 flex flex-wrap items-center gap-3">
            <h1 className="text-4xl font-bold sm:text-[48px]">{L(item.label)}</h1>
            {soon && <span className="rounded-full bg-[#FFF7ED] px-3 py-1 text-sm font-semibold text-[#9A3412]">Coming soon</span>}
          </div>
          <p className="max-w-2xl text-lg text-muted">{L(item.summary)}</p>
        </Container>
      </div>

      <Container className="grid items-start gap-8 py-12 lg:grid-cols-[1fr_360px]">
        <article className="flex flex-col gap-5 text-[17px] leading-relaxed text-body">
          {item.details.map((p) => (
            <p key={p}>{L(p)}</p>
          ))}
          <h2 className="mt-4 text-2xl font-bold text-ink">What you get</h2>
          <ul className="flex flex-col gap-2">
            {item.points.map((p) => (
              <li key={p} className="flex items-start gap-2.5">
                <CheckIcon className="mt-1.5 h-4 w-4 flex-none text-[#067647]" />
                {L(p)}
              </li>
            ))}
          </ul>
          {item.partnerNote && (
            <p className="rounded-xl border border-line bg-white p-4 text-[15px] text-muted">
              Partner offer: we may earn a referral fee if you choose this. It is off unless you switch it on, and it never changes our advice.{' '}
              <Link href="/partner-disclosure" className="underline">
                Read our partner disclosure
              </Link>
              .
            </p>
          )}
          <h2 className="mt-4 text-2xl font-bold text-ink">Questions families ask</h2>
          <div className="flex flex-col gap-3">
            {faq.map((f) => (
              <details key={f.q} className="group rounded-xl border border-line bg-white px-5 py-4 text-base">
                <summary className="cursor-pointer list-none font-semibold text-ink">{f.q}</summary>
                <p className="mt-3 text-muted">{f.a}</p>
              </details>
            ))}
          </div>
        </article>

        <aside className="flex flex-col gap-5 lg:sticky lg:top-24">
          <Card className="flex flex-col gap-3 p-6">
            {item.price?.[country] ? <strong className="text-xl">{item.price[country]}</strong> : <strong className="text-xl">{soon ? 'Launching soon' : 'Free guidance'}</strong>}
            <p className="text-sm text-muted">{soon ? 'Join the list and we will email you once when it opens.' : 'Start with a free 20-minute plan call. No card needed.'}</p>
            {soon ? (
              <WaitlistButton item={item.slug} country={country} />
            ) : (
              <TrackLink href={start} props={{ where: 'item', item: item.slug }}>
                Get my free plan
              </TrackLink>
            )}
          </Card>
          {related.length > 0 && (
            <Card className="flex flex-col gap-1 p-6">
              <strong className="mb-1">Related</strong>
              {related.map((r) => (
                <Link key={r.slug} href={itemPath(section, r, country)} className="flex min-h-11 items-center text-brand">
                  {L(r.label)}
                </Link>
              ))}
            </Card>
          )}
        </aside>
      </Container>

      <Container className="pb-20">
        <CtaBand title="Talk it through for free" text={L(`A free 20-minute call with a counsellor who knows ${c.systemName}.`)} href={start} />
      </Container>
    </main>
  )
}

