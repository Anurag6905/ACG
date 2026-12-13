import { Link } from 'react-router-dom'
import { MENU } from '../config/menu'
import { BRAND } from '../config/site'
import { useScrollTo } from './Header'
import { Container } from './ui'

const YEAR = new Date().getFullYear()

export function Footer() {
  const scrollTo = useScrollTo()
  const policies = ['Privacy & GDPR', 'Refund policy', 'Partner disclosure', 'Terms']
  return (
    <footer className="border-t border-line bg-white">
      <Container className="grid gap-8 py-12 sm:grid-cols-2 lg:grid-cols-5">
        {MENU.map((s) => (
          <div key={s.slug}>
            <Link to={`/${s.slug}`} className="mb-3 block font-semibold text-ink hover:text-brand">
              {s.title}
            </Link>
            <ul className="flex flex-col gap-2 text-sm">
              {s.items.map((it) => (
                <li key={it.slug}>
                  <Link to={`/${s.slug}/${it.slug}`} className="text-muted hover:text-ink">
                    {it.label}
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
            © {YEAR} {BRAND.company} · Counsellors based in India
          </span>
          <div className="flex flex-wrap gap-5">
            {policies.map((l) => (
              // TODO: link each to its policy page once written
              <button key={l} type="button" onClick={() => scrollTo('faq')} className="hover:text-ink">
                {l}
              </button>
            ))}
          </div>
        </Container>
      </div>
    </footer>
  )
}
