'use client'
import type { ComponentProps } from 'react'
import { track, type EventName } from '@/lib/analytics'
import { ButtonLink } from './ui'

/** A button-styled link that records a funnel event; usable from Server Components. */
export function TrackLink({ event = 'cta_clicked', props, ...rest }: ComponentProps<typeof ButtonLink> & { event?: EventName; props?: Record<string, unknown> }) {
  return <ButtonLink {...rest} onClick={() => track(event, props)} />
}
