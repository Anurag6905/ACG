import { NextResponse, type NextRequest } from 'next/server'
import { getServerSupabase } from '@/lib/supabase/server'

// Google sign-in and email links both land here with a one-time code.
export async function GET(req: NextRequest) {
  const { searchParams, origin } = req.nextUrl
  const code = searchParams.get('code')
  const nextParam = searchParams.get('next') ?? '/dashboard'
  const next = nextParam.startsWith('/') && !nextParam.startsWith('//') ? nextParam : '/dashboard'

  const sb = await getServerSupabase()
  if (code && sb) {
    const { error } = await sb.auth.exchangeCodeForSession(code)
    if (!error) {
      // Link bookings made before signing in (same verified email) to this account.
      const { error: claimError } = await sb.rpc('claim_bookings')
      if (claimError) console.error('claim_bookings failed', claimError)
      return NextResponse.redirect(`${origin}${next}`)
    }
  }
  return NextResponse.redirect(`${origin}/login?error=1`)
}
