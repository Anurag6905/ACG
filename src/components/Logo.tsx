import Link from 'next/link'
import { BRAND } from '@/config/site'

export function Logo({ href = '/' }: { href?: string }) {
  return (
    <Link href={href} className="flex flex-none items-center gap-2.5 whitespace-nowrap text-lg font-bold text-ink">
      <svg width="28" height="28" viewBox="0 0 28 28" aria-hidden="true">
        <rect width="28" height="28" rx="8" fill="#2F54EB" />
        <path d="M8 18l6-9 6 9" stroke="#fff" strokeWidth="2.4" fill="none" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      <span>{BRAND.name}</span>
    </Link>
  )
}
