import { NextResponse } from 'next/server'
import { allItems, isCountry } from '@/lib/i18n'
import { isEmail } from '@/lib/dates'
import { demoAllowed } from '@/lib/env'
import { getAdminSupabase } from '@/lib/supabase/server'

// Waitlist items: any "coming soon" menu item, plus Germany.
const ALLOWED = new Set(['germany', ...allItems().filter(({ it }) => it.status === 'soon').map(({ it }) => it.slug)])

export async function POST(req: Request) {
  const body = (await req.json().catch(() => null)) as { email?: unknown; item?: unknown; country?: unknown } | null
  const email = typeof body?.email === 'string' ? body.email.trim().toLowerCase().slice(0, 254) : ''
  const item = typeof body?.item === 'string' ? body.item : ''
  const country = isCountry(body?.country) ? body.country : null
  if (!isEmail(email)) return NextResponse.json({ error: 'Please enter a valid email address.' }, { status: 400 })
  if (!ALLOWED.has(item)) return NextResponse.json({ error: 'Unknown waitlist.' }, { status: 400 })

  const admin = getAdminSupabase()
  if (!admin) {
    if (!demoAllowed()) return NextResponse.json({ error: 'The waitlist is not open yet.' }, { status: 503 })
    console.info('[waitlist demo]', { item, country })
    return NextResponse.json({ ok: true, demo: true })
  }
  // Joining twice is fine: the unique (email, item) constraint makes it a no-op.
  const { error } = await admin.from('waitlist').upsert({ email, item, country }, { onConflict: 'email,item', ignoreDuplicates: true })
  if (error) {
    console.error('Waitlist insert failed', error)
    return NextResponse.json({ error: 'Something went wrong. Please try again.' }, { status: 502 })
  }
  return NextResponse.json({ ok: true, demo: false })
}
