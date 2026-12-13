import type { Metadata } from 'next'
import Link from 'next/link'
import { Container, JsonLd } from '@/components/ui'
import { BRAND, CONTENT, SITE_URL } from '@/config/site'
import { COUNTRIES, alternates } from '@/lib/i18n'

// The x-default page: lets visitors pick their country. Search engines send US and UK searchers straight to /us or /uk via hreflang.
export const metadata: Metadata = {
  title: { absolute: `${BRAND.name} · Affordable US & UK admissions help` },
  alternates: alternates({ us: '/us', uk: '/uk' }, '/'),
}

export default function CountryChooser() {
  return (
    <main>
      <JsonLd
        data={{
          '@context': 'https://schema.org',
          '@type': 'Organization',
          name: BRAND.name,
          url: SITE_URL,
          email: BRAND.supportEmail,
        }}
      />
      <Container className="py-16 sm:py-24">
        <h1 className="mb-4 max-w-3xl text-4xl font-bold leading-[1.05] sm:text-[56px]">Expert admissions help at a third of the usual price</h1>
        <p className="mb-10 max-w-2xl text-lg text-muted">
          One-to-one help from counsellors who studied in the US and UK. Published prices and a free 20-minute plan call. Where do you want to study?
        </p>
        <div className="grid max-w-3xl gap-4 sm:grid-cols-2">
          {COUNTRIES.map((c) => (
            <Link key={c} href={`/${c}`} hrefLang={CONTENT[c].hreflang} className="flex flex-col gap-1 rounded-2xl border-2 border-line bg-white p-6 hover:border-brand">
              <strong className="text-2xl">{c === 'us' ? 'United States' : 'United Kingdom'}</strong>
              <span className="text-muted">{c === 'us' ? 'US colleges · Common App · from $79' : 'UK universities · UCAS · from £49'}</span>
              <span className="mt-2 font-semibold text-brand">Continue →</span>
            </Link>
          ))}
        </div>
        <p className="mt-6 text-sm text-muted">Applying to Germany? We are not open there yet. You can join the waitlist when you get started.</p>
      </Container>
    </main>
  )
}
