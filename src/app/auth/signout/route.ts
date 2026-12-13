import { NextResponse, type NextRequest } from 'next/server'
import { getServerSupabase } from '@/lib/supabase/server'

export async function POST(req: NextRequest) {
  const sb = await getServerSupabase()
  await sb?.auth.signOut()
  return NextResponse.redirect(`${req.nextUrl.origin}/`, { status: 303 })
}
