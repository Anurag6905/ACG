import Link from 'next/link'
import { ButtonLink } from './ui'

export function CtaBand({ title, text, href }: { title: string; text: string; href: string }) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-6 rounded-3xl bg-ink p-8 text-white sm:p-12">
      <div>
        <h2 className="mb-2 text-3xl font-bold">{title}</h2>
        <p className="text-[17px] text-[#D0D5DD]">{text}</p>
      </div>
      <ButtonLink href={href} variant="inverse" className="px-6 py-4 text-[17px]">
        Get my free plan
      </ButtonLink>
    </div>
  )
}

export function Breadcrumbs({ trail }: { trail: { name: string; href?: string }[] }) {
  return (
    <nav aria-label="Breadcrumb" className="mb-4 text-sm text-muted">
      <ol className="flex flex-wrap gap-1.5">
        {trail.map((t, i) => (
          <li key={t.name} className="flex gap-1.5">
            {i > 0 && <span aria-hidden="true">/</span>}
            {t.href ? (
              <Link href={t.href} className="text-muted hover:text-ink">
                {t.name}
              </Link>
            ) : (
              <span aria-current="page" className="text-ink">
                {t.name}
              </span>
            )}
          </li>
        ))}
      </ol>
    </nav>
  )
}
