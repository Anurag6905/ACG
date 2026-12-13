// Country-aware URLs and spelling. Pages live under /us/… and /uk/…; everything else is shared.
import { MENU, findSection, sectionSlug, type MenuItem, type MenuSection } from '@/config/menu'
import type { CountryCode } from '@/config/site'

export const COUNTRIES: CountryCode[] = ['us', 'uk']
export const isCountry = (v: unknown): v is CountryCode => v === 'us' || v === 'uk'

/** US pages use US spelling. The brand name keeps its own spelling. */
export function loc(text: string, c: CountryCode): string {
  if (c === 'uk') return text
  return text
    .replace(/(?<!Apna )([Cc])ounsell/g, '$1ounsel')
    .replace(/\bpractis(e|ing)\b/g, 'practic$1')
    .replace(/\bPractis(e|ing)\b/g, 'Practic$1')
}

export const homePath = (c: CountryCode) => `/${c}`
export const sectionPath = (s: MenuSection, c: CountryCode) => `/${c}/${sectionSlug(s, c)}`
export const itemPath = (s: MenuSection, it: MenuItem, c: CountryCode) => `${sectionPath(s, c)}/${it.slug}`

/** Where an item lives: its own country if the current one does not offer it. */
export function itemHref(s: MenuSection, it: MenuItem, c: CountryCode) {
  return itemPath(s, it, it.countries.includes(c) ? c : it.countries[0])
}

/** The URL country of a pathname, if it has one. */
export function pathCountry(pathname: string): CountryCode | null {
  const first = pathname.split('/')[1]
  return isCountry(first) ? first : null
}

/** The same page in the other country, or the closest page that exists there. */
export function equivalentPath(pathname: string, target: CountryCode): string {
  const [, c, sec, item] = pathname.split('/')
  if (!isCountry(c)) return homePath(target)
  const s = findSection(sec)
  if (!s) return homePath(target)
  const it = s.items.find((i) => i.slug === item)
  if (it && it.countries.includes(target)) return itemPath(s, it, target)
  return sectionPath(s, target)
}

/** hreflang alternates for a page that exists in the given countries. */
export function alternates(paths: Partial<Record<CountryCode, string>>, canonical: string) {
  const languages: Record<string, string> = {}
  if (paths.us && paths.uk) {
    languages['en-US'] = paths.us
    languages['en-GB'] = paths.uk
    languages['x-default'] = '/'
  }
  return { canonical, languages }
}

export const allItems = () => MENU.flatMap((s) => s.items.map((it) => ({ s, it })))
