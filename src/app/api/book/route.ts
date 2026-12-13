import { NextResponse } from 'next/server'
import { parseBooking, type BookingResult } from '@/lib/booking'
import { calBook, calConfigured, SlotTakenError } from '@/lib/cal'
import { demoAllowed } from '@/lib/env'
import { getServerSupabase } from '@/lib/supabase/server'

export async function POST(req: Request) {
  const parsed = parseBooking(await req.json().catch(() => null))
  if (!parsed.ok) return NextResponse.json({ error: parsed.error }, { status: 400 })
  const b = parsed.value

  const live = calConfigured(b.country)
  if (!live && !demoAllowed()) return NextResponse.json({ error: 'Booking is not available yet.' }, { status: 503 })

  let result: BookingResult
  try {
    result = live ? await calBook(b) : { bookingId: `demo-${Date.now().toString(36)}`, demo: true }
  } catch (e) {
    if (e instanceof SlotTakenError) {
      return NextResponse.json({ error: 'Sorry, that time was just taken. Please pick another.' }, { status: 409 })
    }
    console.error(e)
    return NextResponse.json({ error: 'We could not book your call. Please try again.' }, { status: 502 })
  }

  // Save the booking. A failure here must not lose the student's call, so it is logged, not returned.
  // Row-level security allows inserts only (no reads), and only for the visitor's own account.
  const sb = await getServerSupabase()
  if (sb) {
    const user = (await sb.auth.getUser()).data.user
    const { error } = await sb.from('bookings').insert({
      user_id: user?.id ?? null,
      email: b.email,
      name: b.name,
      role: b.role,
      student_name: b.studentName ?? null,
      under_18: b.under18,
      parent_email: b.parentEmail ?? null,
      country: b.country,
      start_year: b.startYear,
      needs: b.needs,
      starts_at: b.startsAt,
      time_zone: b.timeZone,
      partner_offers: b.partnerOffers,
      cal_booking_uid: result.demo ? null : result.bookingId,
      meeting_url: result.meetingUrl ?? null,
      demo: result.demo,
    })
    if (error) console.error('Saving booking failed', error)
  }

  return NextResponse.json(result)
}
