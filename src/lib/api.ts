// Backend stubs. Each function marks where a real service plugs in.
import type { Profile } from './store'

const wait = (ms: number) => new Promise((r) => setTimeout(r, ms))

/** TODO: POST to booking service (e.g. Cal.com / own API), create CRM lead, send magic-link email. */
export async function bookFreeCall(profile: Profile): Promise<{ bookingId: string }> {
  await wait(700)
  return { bookingId: `demo-${profile.day}-${profile.slot.replace(/\W/g, '')}` }
}

/** TODO: save to the waitlist table / email tool. */
export async function joinGermanyWaitlist(): Promise<void> {
  await wait(300)
}
