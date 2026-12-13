import { NextResponse, type NextRequest } from 'next/server'
import { getAdminSupabase, getServerSupabase } from '@/lib/supabase/server'

// Google sign-in and email links both land here with a one-time code.
export async function GET(req: NextRequest) {
  const { searchParams, origin } = req.nextUrl
  const code = searchParams.get('code')
  const nextParam = searchParams.get('next') ?? '/dashboard'
  const next = nextParam.startsWith('/') && !nextParam.startsWith('//') ? nextParam : '/dashboard'

  const sb = await getServerSupabase()
  if (code && sb) {
    const { data, error } = await sb.auth.exchangeCodeForSession(code)
    if (!error) {
      // Link bookings made before signing in (same email) to this account.
      const admin = getAdminSupabase()
      if (admin && data.user?.email) {
        await admin.from('bookings').update({ user_id: data.user.id }).is('user_id', null).eq('email', data.user.email.toLowerCase())
      }
      return NextResponse.redirect(`${origin}${next}`)
    }
  }
  return NextResponse.redirect(`${origin}/login?error=1`)
}
