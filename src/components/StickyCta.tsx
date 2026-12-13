'use client'
import Link from 'next/link'
import { useEffect, useState } from 'react'
import type { CountryCode } from '@/config/site'
import { track } from '@/lib/analytics'

/** On phones, a "Get my free plan" bar appears once the hero button has scrolled away. */
export function StickyCta({ country, from }: { country: CountryCode; from: string }) {
  const [show, setShow] = useState(false)
  useEffect(() => {
    const onScroll = () => {
      const nearEnd = window.innerHeight + window.scrollY > document.body.scrollHeight - 420
      setShow(window.scrollY > 560 && !nearEnd)
    }
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])
  return (
    <div
      aria-hidden={!show}
      className={`fixed inset-x-0 bottom-0 z-20 border-t border-line bg-white/95 px-4 pb-[max(12px,env(safe-area-inset-bottom))] pt-3 backdrop-blur transition-transform duration-300 md:hidden ${show ? 'translate-y-0' : 'translate-y-full'}`}
    >
      <Link
        href={`/get-started?country=${country}`}
        tabIndex={show ? 0 : -1}
        onClick={() => track('cta_clicked', { where: 'sticky_mobile', country })}
        className="press flex min-h-12 items-center justify-between rounded-xl bg-brand px-5 font-semibold text-white"
      >
        <span>Get my free plan</span>
        <span className="text-sm font-medium text-[#C7D2FE]">{from} · free call</span>
      </Link>
    </div>
  )
}
