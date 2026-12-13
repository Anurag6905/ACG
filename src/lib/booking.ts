// Shared between the onboarding form and the /api/book route, so both validate the same way.
import type { CountryCode } from '@/config/site'
import { CONTENT } from '@/config/site'
import { isEmail } from './dates'

export type Role = 'student' | 'parent'

export interface BookingRequest {
  country: CountryCode
  role: Role
  startYear: string
  needs: string[]
  startsAt: string // ISO instant of the call
  timeZone: string // the student's IANA zone
  name: string
  email: string
  studentName?: string
  under18: boolean
  parentEmail?: string
  partnerOffers: boolean
  consent: boolean
}

export interface BookingResult {
  bookingId: string
  meetingUrl?: string
  rescheduleUrl?: string
  demo: boolean
}

const str = (v: unknown, max = 200) => (typeof v === 'string' ? v.trim().slice(0, max) : '')

/** Returns a clean request, or an error message. */
export function parseBooking(body: unknown): { ok: true; value: BookingRequest } | { ok: false; error: string } {
  const b = (body ?? {}) as Record<string, unknown>
  const country = b.country
  if (country !== 'us' && country !== 'uk') return { ok: false, error: 'Choose a country.' }
  const c = CONTENT[country]
  const role = b.role === 'parent' ? 'parent' : 'student'
  const startYear = str(b.startYear)
  if (!c.startYears.includes(startYear)) return { ok: false, error: 'Choose a start year.' }
  const needs = Array.isArray(b.needs) ? b.needs.filter((n): n is string => typeof n === 'string' && c.needs.includes(n)) : []
  if (!needs.length) return { ok: false, error: 'Choose at least one thing we can help with.' }
  const startsAt = str(b.startsAt, 40)
  const t = Date.parse(startsAt)
  if (!Number.isFinite(t) || t < Date.now()) return { ok: false, error: 'Choose a time for your call.' }
  const timeZone = str(b.timeZone, 64) || c.timeZone
  const name = str(b.name, 120)
  if (name.length < 2) return { ok: false, error: 'Please enter your name.' }
  const email = str(b.email, 254).toLowerCase()
  if (!isEmail(email)) return { ok: false, error: 'Please enter a valid email address.' }
  const studentName = role === 'parent' ? str(b.studentName, 120) : undefined
  if (role === 'parent' && (!studentName || studentName.length < 2)) return { ok: false, error: 'Please enter the student’s name.' }
  const under18 = role === 'student' && b.under18 === true
  const parentEmail = under18 ? str(b.parentEmail, 254).toLowerCase() : undefined
  if (under18 && !isEmail(parentEmail ?? '')) return { ok: false, error: 'Please enter a parent or guardian email.' }
  if (b.consent !== true) return { ok: false, error: 'Please accept the Terms and Privacy Policy to continue.' }
  return {
    ok: true,
    value: { country, role, startYear, needs, startsAt: new Date(t).toISOString(), timeZone, name, email, studentName, under18, parentEmail, partnerOffers: b.partnerOffers === true, consent: true },
  }
}
