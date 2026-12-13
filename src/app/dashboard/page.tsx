import type { Metadata } from 'next'
import type { Profile } from '@/lib/store'
import { getServerSupabase } from '@/lib/supabase/server'
import Dashboard from './Dashboard'

export const dynamic = 'force-dynamic'

export const metadata: Metadata = { title: 'My plan', robots: { index: false } }

interface BookingRow {
  id: string
  created_at: string
  email: string
  name: string
  role: 'student' | 'parent'
  student_name: string | null
  under_18: boolean
  parent_email: string | null
  country: 'us' | 'uk'
  start_year: string
  needs: string[]
  starts_at: string
  time_zone: string
  partner_offers: boolean
  cal_booking_uid: string | null
  meeting_url: string | null
  demo: boolean
}

const toProfile = (b: BookingRow): Profile => ({
  country: b.country,
  role: b.role,
  startYear: b.start_year,
  needs: b.needs,
  startsAt: b.starts_at,
  timeZone: b.time_zone,
  name: b.name,
  email: b.email,
  studentName: b.student_name ?? undefined,
  under18: b.under_18,
  parentEmail: b.parent_email ?? undefined,
  partnerOffers: b.partner_offers,
  bookingId: b.cal_booking_uid ?? b.id,
  meetingUrl: b.meeting_url ?? undefined,
  rescheduleUrl: b.cal_booking_uid ? `https://cal.com/reschedule/${b.cal_booking_uid}` : undefined,
  demo: b.demo,
  createdAt: b.created_at,
})

export default async function DashboardPage() {
  const sb = await getServerSupabase()
  const user = sb ? (await sb.auth.getUser()).data.user : null
  let serverProfile: Profile | null = null
  let serverTasks: Record<string, boolean> | null = null
  if (sb && user) {
    const { data: tasks } = await sb.from('task_progress').select('task, done')
    serverTasks = Object.fromEntries((tasks ?? []).map((t: { task: string; done: boolean }) => [t.task, t.done]))
    // Row-level security only returns this user's bookings.
    const { data } = await sb.from('bookings').select('*').order('created_at', { ascending: false }).limit(1).maybeSingle<BookingRow>()
    if (data) serverProfile = toProfile(data)
  }
  return (
    <main>
      <Dashboard serverProfile={serverProfile} serverTasks={serverTasks} signedInEmail={user?.email ?? null} />
    </main>
  )
}
