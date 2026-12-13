import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { Breadcrumbs } from './CtaBand'
import { Container } from './ui'
import { POLICIES, findPolicy } from '@/config/policies'
import Link from 'next/link'

export function policyMetadata(slug: string): Metadata {
  const p = findPolicy(slug)
  return p ? { title: p.title, description: p.description, alternates: { canonical: `/${slug}` } } : {}
}

export function PolicyPage({ slug }: { slug: string }) {
  const p = findPolicy(slug)
  if (!p) notFound()
  return (
    <main>
      <Container className="max-w-[820px] py-12">
        <Breadcrumbs trail={[{ name: 'Home', href: '/' }, { name: p.title }]} />
        <h1 className="mb-2 text-4xl font-bold">{p.title}</h1>
        <p className="mb-2 text-muted">Last updated: {p.updated}</p>
        {/* TODO: remove once a lawyer has reviewed the policies */}
        <p className="mb-8 rounded-xl border border-[#FED7AA] bg-[#FFF7ED] px-4 py-3 text-sm text-[#7C2D12]">Draft for legal review. Text in [square brackets] will be filled in before launch.</p>
        <div className="flex flex-col gap-8 text-[17px] leading-relaxed text-body">
          {p.sections.map((s) => (
            <section key={s.heading}>
              <h2 className="mb-2 text-2xl font-bold text-ink">{s.heading}</h2>
              {s.paras.map((t) => (
                <p key={t} className="mb-3">
                  {t}
                </p>
              ))}
            </section>
          ))}
        </div>
        <nav aria-label="Other policies" className="mt-12 flex flex-wrap gap-5 border-t border-line pt-6 text-sm">
          {POLICIES.filter((x) => x.slug !== slug).map((x) => (
            <Link key={x.slug} href={`/${x.slug}`} className="font-semibold text-brand">
              {x.title}
            </Link>
          ))}
        </nav>
      </Container>
    </main>
  )
}
