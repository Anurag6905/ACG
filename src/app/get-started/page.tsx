import type { Metadata } from 'next'
import { isCountry } from '@/lib/i18n'
import Onboarding from './Onboarding'

export const metadata: Metadata = { title: 'Get your free plan', robots: { index: false } }

export default async function GetStartedPage({ searchParams }: { searchParams: Promise<{ country?: string }> }) {
  const { country } = await searchParams
  return <Onboarding initialCountry={isCountry(country) ? country : null} />
}
