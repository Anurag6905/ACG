'use client'
import { usePathname } from 'next/navigation'
import { pathCountry } from '@/lib/i18n'
import { useStore } from '@/lib/store'

/** The country of the current URL, or the visitor's last choice on shared pages. */
export function useCountry() {
  const pathname = usePathname()
  const { country } = useStore()
  return pathCountry(pathname) ?? country
}
