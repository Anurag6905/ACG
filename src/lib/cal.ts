import 'server-only'
// Cal.com API v2. Each country has its own event type (its own counsellors and working hours).
// Docs: https://cal.com/docs/api-reference/v2
import { CONTENT, type CountryCode } from '@/config/site'
import type { BookingRequest, BookingResult } from './booking'
import { dateInZone, zonedTimeToUtc } from './dates'

const API = 'https://api.cal.com/v2'

function eventTypeId(c: CountryCode): number | null {
  const raw = c === 'us' ? process.env.CAL_EVENT_TYPE_ID_US : process.env.CAL_EVENT_TYPE_ID_UK
  const n = Number(raw)
  return raw && Number.isFinite(n) ? n : null
}

export const calConfigured = (c: CountryCode) => Boolean(process.env.CAL_API_KEY && eventTypeId(c))

const headers = (version: string) => ({
  Authorization: `Bearer ${process.env.CAL_API_KEY}`,
  'cal-api-version': version,
  'Content-Type': 'application/json',
})

/** Next free start times (ISO), for the next `days` days. */
export async function calSlots(c: CountryCode, days = 10): Promise<string[]> {
  const start = new Date()
  const end = new Date(start.getTime() + days * 86400000)
  const qs = new URLSearchParams({
    eventTypeId: String(eventTypeId(c)),
    start: start.toISOString(),
    end: end.toISOString(),
    timeZone: 'UTC',
  })
  const res = await fetch(`${API}/slots?${qs}`, { headers: headers('2024-09-04'), cache: 'no-store' })
  if (!res.ok) throw new Error(`Cal.com slots failed: ${res.status}`)
  const json = (await res.json()) as { data?: Record<string, { start: string }[]> }
  return Object.values(json.data ?? {})
    .flat()
    .map((s) => new Date(s.start).toISOString())
    .sort()
}

export class SlotTakenError extends Error {}

export async function calBook(b: BookingRequest): Promise<BookingResult> {
  const guests = [b.parentEmail].filter(Boolean) as string[]
  const res = await fetch(`${API}/bookings`, {
    method: 'POST',
    headers: headers('2024-08-13'),
    body: JSON.stringify({
      start: b.startsAt,
      eventTypeId: eventTypeId(b.country),
      attendee: { name: b.name, email: b.email, timeZone: b.timeZone, language: 'en' },
      guests,
      metadata: {
        role: b.role,
        studentName: b.studentName ?? '',
        startYear: b.startYear,
        needs: b.needs.join(', ').slice(0, 450),
      },
    }),
  })
  const json = (await res.json().catch(() => ({}))) as { status?: string; data?: { uid?: string; meetingUrl?: string; location?: string }; error?: { message?: string } }
  if (!res.ok || json.status !== 'success' || !json.data?.uid) {
    const msg = json.error?.message ?? ''
    if (res.status === 409 || /slot|available|booked/i.test(msg)) throw new SlotTakenError(msg)
    throw new Error(`Cal.com booking failed: ${res.status} ${msg}`)
  }
  const meetingUrl = json.data.meetingUrl ?? (json.data.location?.startsWith('http') ? json.data.location : undefined)
  return { bookingId: json.data.uid, meetingUrl, rescheduleUrl: `https://cal.com/reschedule/${json.data.uid}`, demo: false }
}

/** Demo slots from the times in site.ts, in the counsellors' zone, skipping Sundays. */
export function demoSlots(c: CountryCode, days = 4, from = new Date()): string[] {
  const { timeZone, slots } = CONTENT[c]
  const out: string[] = []
  const d = new Date(from)
  for (let i = 1; out.length < days * slots.length && i < 14; i++) {
    const day = new Date(d.getTime() + i * 86400000)
    const date = dateInZone(day, timeZone)
    const weekday = new Date(`${date}T12:00:00Z`).getUTCDay()
    if (weekday === 0) continue
    for (const t of slots) out.push(zonedTimeToUtc(date, t, timeZone).toISOString())
  }
  return out
}
