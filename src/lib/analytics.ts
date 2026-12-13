// Funnel events. TODO: wire this to GA4 or PostHog (after cookie consent). For now it logs in development.
export type EventName =
  | 'country_switched'
  | 'cta_clicked'
  | 'onboarding_step_viewed'
  | 'onboarding_step_completed'
  | 'germany_waitlist_joined'
  | 'waitlist_joined'
  | 'call_booked'
  | 'task_toggled'
  | 'plan_clicked'
  | 'login_started'

export function track(event: EventName, props: Record<string, unknown> = {}) {
  if (process.env.NODE_ENV !== 'production') console.info('[track]', event, props)
}
