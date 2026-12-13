import type { ButtonHTMLAttributes, ReactNode } from 'react'
import { Link, type LinkProps } from 'react-router-dom'

const base =
  'inline-flex items-center justify-center gap-2 rounded-xl font-semibold transition-colors min-h-11 px-5 py-3 disabled:cursor-not-allowed'
const variants = {
  primary: 'bg-brand text-white hover:bg-brand-dark disabled:bg-line disabled:text-muted',
  secondary: 'bg-white text-ink border border-[#D0D5DD] hover:bg-ground',
  ghost: 'text-body hover:text-ink',
  inverse: 'bg-white text-ink hover:bg-brand-soft',
}
type Variant = keyof typeof variants

export function Button({ variant = 'primary', className = '', ...rest }: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: Variant }) {
  return <button className={`${base} ${variants[variant]} ${className}`} {...rest} />
}

export function ButtonLink({ variant = 'primary', className = '', ...rest }: LinkProps & { variant?: Variant }) {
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
    <button type="button" aria-pressed={selected} onClick={onClick} className={`min-h-11 border-2 font-medium ${shapeCls} ${state}`}>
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
