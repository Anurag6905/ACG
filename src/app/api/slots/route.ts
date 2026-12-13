import { NextResponse, type NextRequest } from 'next/server'
import { calConfigured, calSlots, demoSlots } from '@/lib/cal'
import { demoAllowed } from '@/lib/env'
import { isCountry } from '@/lib/i18n'

export const dynamic = 'force-dynamic'

export async function GET(req: NextRequest) {
  const country = req.nextUrl.searchParams.get('country')
  if (!isCountry(country)) return NextResponse.json({ error: 'Unknown country' }, { status: 400 })

  if (calConfigured(country)) {
    try {
      return NextResponse.json({ slots: await calSlots(country), demo: false })
    } catch (e) {
      console.error(e)
      return NextResponse.json({ error: 'We could not load call times. Please try again in a minute.' }, { status: 502 })
    }
  }
  if (!demoAllowed()) return NextResponse.json({ error: 'Booking is not available yet.' }, { status: 503 })
  return NextResponse.json({ slots: demoSlots(country), demo: true })
}
