'use client'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useEffect, useRef, useState } from 'react'
import { MENU } from '@/config/menu'
import { CONTENT, type CountryCode } from '@/config/site'
import { track } from '@/lib/analytics'
import { homePath, itemHref, loc, sectionPath } from '@/lib/i18n'
import { useStore } from '@/lib/store'
import { AccountMenu } from './AccountMenu'
import { CountrySwitch } from './CountrySwitch'
import { Logo } from './Logo'
import { ButtonLink, Container } from './ui'
import { useCountry } from './useCountry'

function CountryTag({ countries }: { countries: CountryCode[] }) {
  if (countries.length !== 1) return null
  return <span className="ml-2 rounded-full bg-[#F2F4F7] px-2 py-0.5 text-[11px] font-semibold text-muted">{CONTENT[countries[0]].label}</span>
}

function Chevron({ open }: { open: boolean }) {
  return (
    <svg viewBox="0 0 20 20" className={`h-4 w-4 transition-transform ${open ? 'rotate-180' : ''}`} aria-hidden="true">
      <path d="M5 8l5 5 5-5" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

export function Header() {
  const pathname = usePathname()
  const country = useCountry()
  const { profile } = useStore()
  const [scrolled, setScrolled] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)
  const [openMenu, setOpenMenu] = useState<string | null>(null)
  const navRef = useRef<HTMLElement>(null)
  const L = (s: string) => loc(s, country)

  // Close menus on route change, outside click and Escape.
  const [lastPath, setLastPath] = useState(pathname)
  if (lastPath !== pathname) {
    setLastPath(pathname)
    setOpenMenu(null)
    setMobileOpen(false)
  }
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 4)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])
  useEffect(() => {
    const onDown = (e: MouseEvent) => {
      if (navRef.current && !navRef.current.contains(e.target as Node)) setOpenMenu(null)
    }
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpenMenu(null)
    }
    document.addEventListener('mousedown', onDown)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('mousedown', onDown)
      document.removeEventListener('keydown', onKey)
    }
  }, [])

  // Onboarding gets a focused header: no menu, no distractions.
  if (pathname === '/get-started') {
    return (
      <header className="border-b border-line bg-white">
        <Container className="flex items-center justify-between gap-4 py-3">
          <Logo href={homePath(country)} />
          <ButtonLink href={homePath(country)} variant="ghost" className="px-1">
            Save and exit
          </ButtonLink>
        </Container>
      </header>
    )
  }

  const showSwitch = pathname !== '/dashboard'
  const section = pathname.split('/')[2]
  const startHref = `/get-started?country=${country}`

  return (
    <header className={`sticky top-0 z-30 border-b bg-white/95 backdrop-blur transition-shadow ${scrolled || mobileOpen ? 'border-line shadow-[0_4px_16px_rgba(16,24,40,.06)]' : 'border-transparent'}`}>
      <div className="mx-auto flex w-full max-w-[1320px] items-center justify-between gap-3 whitespace-nowrap px-6 py-3">
        <Logo href={homePath(country)} />

        {/* Desktop menu */}
        <nav ref={navRef} aria-label="Main" className="hidden min-[1340px]:block">
          <ul className="flex items-center">
            {MENU.map((s) => {
              const open = openMenu === s.slug
              const active = !!section && (section === s.slug || section === s.slugs?.[country])
              return (
                <li key={s.slug} className="relative">
                  <button
                    type="button"
                    aria-expanded={open}
                    aria-controls={`menu-${s.slug}`}
                    onClick={() => setOpenMenu(open ? null : s.slug)}
                    className={`flex min-h-11 items-center gap-1 rounded-lg px-2.5 text-[15px] font-medium hover:bg-ground ${active ? 'text-brand-dark' : 'text-body'}`}
                  >
                    {L(s.label)}
                    <Chevron open={open} />
                  </button>
                  {open && (
                    <div id={`menu-${s.slug}`} className="animate-pop absolute left-0 top-full mt-2 w-[340px] whitespace-normal rounded-2xl border border-line bg-white p-2 shadow-[0_16px_40px_rgba(16,24,40,.12)]">
                      {s.items.map((it) => (
                        <Link key={it.slug} href={itemHref(s, it, country)} className="block rounded-xl px-3 py-2.5 hover:bg-ground">
                          <span className="flex items-center font-semibold text-ink">
                            {L(it.label)}
                            <CountryTag countries={it.countries} />
                          </span>
                          <span className="block text-sm text-muted">{L(it.summary)}</span>
                        </Link>
                      ))}
                      <Link href={sectionPath(s, country)} className="mt-1 block rounded-xl border-t border-line px-3 py-2.5 text-sm font-semibold text-brand">
                        See all {L(s.title).toLowerCase()} →
                      </Link>
                    </div>
                  )}
                </li>
              )
            })}
          </ul>
        </nav>

        <div className="hidden items-center gap-2 min-[1340px]:flex">
          {showSwitch && <CountrySwitch size="sm" />}
          <Link href={`${homePath(country)}#pricing`} className="flex min-h-11 items-center px-2 text-[15px] font-medium text-body hover:text-ink">
            Pricing
          </Link>
          <AccountMenu hasLocalPlan={!!profile} />
          <ButtonLink href={startHref} onClick={() => track('cta_clicked', { where: 'header' })} className="px-4 py-2.5">
            Get my free plan
          </ButtonLink>
        </div>

        <button
          type="button"
          className="min-h-11 rounded-lg px-3 font-medium text-body min-[1340px]:hidden"
          aria-expanded={mobileOpen}
          aria-controls="mobile-nav"
          onClick={() => setMobileOpen((o) => !o)}
        >
          {mobileOpen ? 'Close' : 'Menu'}
        </button>
      </div>

      {/* Mobile and tablet menu */}
      {mobileOpen && (
        <nav id="mobile-nav" aria-label="Main" className="animate-fade max-h-[calc(100vh-64px)] overflow-y-auto whitespace-normal border-t border-line bg-white min-[1340px]:hidden">
          <Container className="flex flex-col gap-1 py-3">
            {MENU.map((s) => (
              <details key={s.slug} className="group rounded-xl">
                <summary className="flex min-h-12 cursor-pointer list-none items-center justify-between px-1 text-[17px] font-semibold">
                  {L(s.title)}
                  <span aria-hidden="true" className="text-muted transition-transform group-open:rotate-45">
                    +
                  </span>
                </summary>
                <div className="flex flex-col pb-2 pl-1">
                  {s.items.map((it) => (
                    <Link key={it.slug} href={itemHref(s, it, country)} className="flex min-h-11 items-center text-body">
                      {L(it.label)}
                      <CountryTag countries={it.countries} />
                    </Link>
                  ))}
                  <Link href={sectionPath(s, country)} className="min-h-11 py-2 font-semibold text-brand">
                    See all →
                  </Link>
                </div>
              </details>
            ))}
            <div className="mt-2 flex flex-wrap items-center gap-3 border-t border-line pt-4">
              {showSwitch && <CountrySwitch />}
              <Link href={`${homePath(country)}#pricing`} className="flex min-h-11 items-center px-2 font-semibold text-body">
                Pricing
              </Link>
              <AccountMenu hasLocalPlan={!!profile} compact />
              <ButtonLink href={startHref} className="w-full">
                Get my free plan
              </ButtonLink>
            </div>
          </Container>
        </nav>
      )}
    </header>
  )
}
