import Link from 'next/link'
import type { ButtonHTMLAttributes, ComponentProps, ReactNode } from 'react'

const base =
  'press inline-flex items-center justify-center gap-2 rounded-xl font-semibold min-h-11 px-5 py-3 disabled:cursor-not-allowed'
const variants = {
  primary: 'bg-brand text-white shadow-[0_1px_2px_rgba(16,24,40,.08)] hover:bg-brand-dark hover:shadow-[0_6px_16px_rgba(47,84,235,.25)] disabled:bg-line disabled:text-muted disabled:shadow-none',
  secondary: 'bg-white text-ink border border-[#D0D5DD] hover:bg-ground',
  ghost: 'text-body hover:text-ink',
  inverse: 'bg-white text-ink hover:bg-brand-soft',
}
type Variant = keyof typeof variants

export function Button({ variant = 'primary', className = '', ...rest }: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: Variant }) {
  return <button type="button" className={`${base} ${variants[variant]} ${className}`} {...rest} />
}

export function ButtonLink({ variant = 'primary', className = '', ...rest }: ComponentProps<typeof Link> & { variant?: Variant }) {
  return <Link className={`${base} ${variants[variant]} ${className}`} {...rest} />
}

export function Container({ children, className = '' }: { children: ReactNode; className?: string }) {
  return <div className={`mx-auto w-full max-w-[1200px] px-6 ${className}`}>{children}</div>
}

export function Card({ children, className = '' }: { children: ReactNode; className?: string }) {
  return <div className={`rounded-2xl border border-line bg-white ${className}`}>{children}</div>
}

/** Selectable pill / tile. aria-pressed tells screen readers whether it is selected. */
export function Choice({
  selected,
  onClick,
  children,
  shape = 'pill',
}: {
  selected: boolean
  onClick: () => void
  children: ReactNode
  shape?: 'pill' | 'tile'
}) {
  const shapeCls = shape === 'pill' ? 'rounded-full px-[18px] py-2.5' : 'rounded-xl px-4 py-3 text-left w-full'
  const state = selected
    ? shape === 'pill'
      ? 'bg-brand text-white border-brand'
      : 'bg-brand-soft text-ink border-brand'
    : 'bg-white text-body border-line hover:border-[#98A2B3]'
  return (
    <button type="button" aria-pressed={selected} onClick={onClick} className={`press min-h-11 border-2 font-medium ${shapeCls} ${state}`}>
      {shape === 'tile' && selected ? <span aria-hidden="true">✓ </span> : null}
      {children}
    </button>
  )
}

export function CheckIcon({ className = '' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
      <path d="M5 12.5l4.5 4.5L19 7.5" stroke="currentColor" strokeWidth="2.6" fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

export function GoogleIcon() {
  return (
    <svg viewBox="0 0 48 48" className="h-5 w-5" aria-hidden="true">
      <path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5z" />
      <path fill="#FF3D00" d="M6.3 14.7l6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z" />
      <path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-8l-6.5 5C9.5 39.6 16.2 44 24 44z" />
      <path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.4-.4-3.5z" />
    </svg>
  )
}

/** Renders schema.org data for search engines. */
export function JsonLd({ data }: { data: object }) {
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, '\\u003c') }} />
}

/** Neutral avatar until real counsellor photos exist. */
export function AvatarPlaceholder({ size = 56, dark = false }: { size?: number; dark?: boolean }) {
  return (
    <span
      aria-hidden="true"
      style={{ width: size, height: size }}
      className={`flex flex-none items-center justify-center overflow-hidden rounded-full ${dark ? 'bg-[#344054] text-[#98A2B3]' : 'bg-brand-soft text-[#A3B4F7]'}`}
    >
      <svg viewBox="0 0 24 24" style={{ width: size * 0.62, height: size * 0.62, marginTop: size * 0.18 }} fill="currentColor">
        <circle cx="12" cy="8" r="4.2" />
        <path d="M3.5 22c.8-4.6 4.3-7.4 8.5-7.4s7.7 2.8 8.5 7.4z" />
      </svg>
    </span>
  )
}
