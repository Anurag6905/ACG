'use client'
import { useEffect } from 'react'
import type { CountryCode } from '@/config/site'
import { useStore } from '@/lib/store'

/** Remembers the country of the page being viewed, so shared pages (onboarding, policies) use it too. */
export function CountrySync({ country }: { country: CountryCode }) {
  const { setCountry, hydrated } = useStore()
  useEffect(() => {
    if (hydrated) setCountry(country)
  }, [country, hydrated, setCountry])
  return null
}
