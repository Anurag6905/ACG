'use client'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { CONTENT, type CountryCode } from '@/config/site'
import { track } from '@/lib/analytics'
import { COUNTRIES, equivalentPath, pathCountry } from '@/lib/i18n'
import { useStore } from '@/lib/store'

/** On country pages it links to the same page in the other country; elsewhere it just remembers the choice. */
export function CountrySwitch({ size = 'md' }: { size?: 'sm' | 'md' }) {
  const pathname = usePathname()
  const store = useStore()
  const urlCountry = pathCountry(pathname)
  const current = urlCountry ?? store.country
  const pad = size === 'sm' ? 'px-3 py-1.5 text-sm' : 'px-3.5 py-2'
  const cls = (c: CountryCode) =>
    `inline-flex min-h-9 items-center rounded-full font-medium ${pad} ${current === c ? 'bg-white font-semibold text-ink shadow-sm' : 'text-muted hover:text-ink'}`
  const onPick = (c: CountryCode) => {
    store.setCountry(c)
    track('country_switched', { country: c })
  }
  return (
    <div role="group" aria-label="Choose country" className="flex rounded-full bg-[#F2F4F7] p-1">
      {COUNTRIES.map((c) =>
        urlCountry ? (
          <Link key={c} href={equivalentPath(pathname, c)} aria-current={current === c ? 'page' : undefined} onClick={() => onPick(c)} className={cls(c)}>
            {CONTENT[c].label}
          </Link>
        ) : (
          <button key={c} type="button" aria-pressed={current === c} onClick={() => onPick(c)} className={cls(c)}>
            {CONTENT[c].label}
          </button>
        ),
      )}
    </div>
  )
}
