import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import { CONTENT, type CountryCode, type CountryContent } from '../config/site'
import { clear, load, save } from './storage'

export type Role = 'student' | 'parent'

export interface Profile {
  country: CountryCode
  role: Role
  startYear: string
  needs: string[]
  day: string // label, e.g. "Tue 15 Dec"
  slot: string // e.g. "6:30 pm"
  name: string
  email: string
  studentName?: string
  under18: boolean
  parentEmail?: string
  partnerOffers: boolean
  bookingId?: string
  createdAt: string
}

interface State {
  country: CountryCode
  profile: Profile | null
  tasksDone: Record<string, boolean>
  germanyWaitlist: boolean
}

const initial: State = { country: 'us', profile: null, tasksDone: {}, germanyWaitlist: false }

interface Store extends State {
  content: CountryContent
  setCountry: (c: CountryCode) => void
  saveProfile: (p: Profile) => void
  toggleTask: (task: string) => void
  joinWaitlist: () => void
  reset: () => void
}

const Ctx = createContext<Store | null>(null)

export function StoreProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<State>(() => load(initial))
  useEffect(() => {
    save(state)
  }, [state])

  const value = useMemo<Store>(
    () => ({
      ...state,
      content: CONTENT[state.country],
      setCountry: (country) => setState((s) => ({ ...s, country })),
      saveProfile: (profile) => setState((s) => ({ ...s, profile, country: profile.country, tasksDone: {} })),
      toggleTask: (task) => setState((s) => ({ ...s, tasksDone: { ...s.tasksDone, [task]: !s.tasksDone[task] } })),
      joinWaitlist: () => setState((s) => ({ ...s, germanyWaitlist: true })),
      reset: () => {
        clear()
        setState(initial)
      },
    }),
    [state],
  )
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>
}

export function useStore() {
  const s = useContext(Ctx)
  if (!s) throw new Error('useStore must be used inside StoreProvider')
  return s
}
