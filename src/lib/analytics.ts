// Funnel events. Wire this to GA4, PostHog or Mixpanel later; for now it logs to the console.
export type EventName =
  | 'country_switched'
  | 'cta_clicked'
  | 'onboarding_step_viewed'
  | 'onboarding_step_completed'
  | 'germany_waitlist_joined'
  | 'call_booked'
  | 'task_toggled'
  | 'plan_clicked'

export function track(event: EventName, props: Record<string, unknown> = {}) {
  if (import.meta.env.DEV) console.info('[track]', event, props)
}
