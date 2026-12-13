'use client'
import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import { CONTENT, type CountryCode, type CountryContent } from '@/config/site'
import type { Role } from './booking'
import { clear, load, save } from './storage'

export type { Role }

export interface Profile {
  country: CountryCode
  role: Role
  startYear: string
  needs: string[]
  startsAt: string // ISO instant of the free call
  timeZone: string // zone the student chose times in
  name: string
  email: string
  studentName?: string
  under18: boolean
  parentEmail?: string
  partnerOffers: boolean
  bookingId?: string
  meetingUrl?: string
  rescheduleUrl?: string
  demo?: boolean
  createdAt: string
}

interface State {
  country: CountryCode
  profile: Profile | null
  tasksDone: Record<string, boolean>
  waitlists: string[] // waitlist items joined on this device
}

const initial: State = { country: 'us', profile: null, tasksDone: {}, waitlists: [] }

interface Store extends State {
  /** False until saved state has been read from this browser (avoids hydration mismatches). */
  hydrated: boolean
  content: CountryContent
  setCountry: (c: CountryCode) => void
  saveProfile: (p: Profile) => void
  toggleTask: (task: string) => void
  joinedWaitlist: (item: string) => void
  reset: () => void
}

const Ctx = createContext<Store | null>(null)

export function StoreProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<State>(initial)
  const [hydrated, setHydrated] = useState(false)

  useEffect(() => {
    // Saved state only exists in the browser, so it is read after the first render.
    setState((s) => ({ ...load(initial), country: s.country }))
    setHydrated(true)
  }, [])
  useEffect(() => {
    if (hydrated) save(state)
  }, [state, hydrated])

  const value = useMemo<Store>(
    () => ({
      ...state,
      hydrated,
      content: CONTENT[state.country],
      setCountry: (country) => setState((s) => (s.country === country ? s : { ...s, country })),
      saveProfile: (profile) => setState((s) => ({ ...s, profile, country: profile.country, tasksDone: {} })),
      toggleTask: (task) => setState((s) => ({ ...s, tasksDone: { ...s.tasksDone, [task]: !s.tasksDone[task] } })),
      joinedWaitlist: (item) => setState((s) => (s.waitlists.includes(item) ? s : { ...s, waitlists: [...s.waitlists, item] })),
      reset: () => {
        clear()
        setState(initial)
      },
    }),
    [state, hydrated],
  )
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>
}

export function useStore() {
  const s = useContext(Ctx)
  if (!s) throw new Error('useStore must be used inside StoreProvider')
  return s
}
