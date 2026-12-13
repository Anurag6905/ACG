import { notFound } from 'next/navigation'
import { CountrySync } from '@/components/CountrySync'
import { StickyCta } from '@/components/StickyCta'
import { CONTENT } from '@/config/site'
import { COUNTRIES, isCountry } from '@/lib/i18n'

export const generateStaticParams = () => COUNTRIES.map((country) => ({ country }))

export default async function CountryLayout({ children, params }: { children: React.ReactNode; params: Promise<{ country: string }> }) {
  const { country } = await params
  if (!isCountry(country)) notFound()
  return (
    <>
      <CountrySync country={country} />
      <div className="animate-fade">{children}</div>
      <StickyCta country={country} from={`from ${CONTENT[country].plans[0].price}`} />
    </>
  )
}
