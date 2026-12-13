'use client'
import Link from 'next/link'
import { MENU } from '@/config/menu'
import { POLICIES } from '@/config/policies'
import { BRAND } from '@/config/site'
import { itemHref, loc, sectionPath } from '@/lib/i18n'
import { Container } from './ui'
import { useCountry } from './useCountry'

const YEAR = new Date().getFullYear()

export function Footer() {
  const country = useCountry()
  const L = (s: string) => loc(s, country)
  return (
    <footer className="border-t border-line bg-white">
      <Container className="grid gap-8 py-12 sm:grid-cols-2 lg:grid-cols-5">
        {MENU.map((s) => (
          <div key={s.slug}>
            <Link href={sectionPath(s, country)} className="mb-3 block font-semibold text-ink hover:text-brand">
              {L(s.title)}
            </Link>
            <ul className="flex flex-col gap-2 text-sm">
              {s.items.map((it) => (
                <li key={it.slug}>
                  <Link href={itemHref(s, it, country)} className="text-muted hover:text-ink">
                    {L(it.label)}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </Container>
      <div className="border-t border-line">
        <Container className="flex flex-wrap justify-between gap-5 py-6 text-sm text-muted">
          <span>
            © {YEAR} {BRAND.company} · {L('Counsellors based in India')}
          </span>
          <nav aria-label="Policies" className="flex flex-wrap gap-5">
            {POLICIES.map((p) => (
              <Link key={p.slug} href={`/${p.slug}`} className="hover:text-ink">
                {p.title}
              </Link>
            ))}
          </nav>
        </Container>
      </div>
    </footer>
  )
}
