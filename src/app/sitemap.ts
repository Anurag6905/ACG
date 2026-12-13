import type { MetadataRoute } from 'next'
import { MENU } from '@/config/menu'
import { POLICIES } from '@/config/policies'
import { SITE_URL } from '@/config/site'
import { COUNTRIES, itemPath, sectionPath } from '@/lib/i18n'

type Entry = MetadataRoute.Sitemap[number]

/** One entry per country version, each listing its hreflang siblings. */
function localized(paths: Partial<Record<'us' | 'uk', string>>, priority: number): Entry[] {
  const both = paths.us && paths.uk
  const languages = both ? { 'en-US': `${SITE_URL}${paths.us}`, 'en-GB': `${SITE_URL}${paths.uk}`, 'x-default': `${SITE_URL}/` } : undefined
  return COUNTRIES.filter((c) => paths[c]).map((c) => ({
    url: `${SITE_URL}${paths[c]}`,
    changeFrequency: 'weekly',
    priority,
    ...(languages ? { alternates: { languages } } : {}),
  }))
}

export default function sitemap(): MetadataRoute.Sitemap {
  const entries: Entry[] = [{ url: `${SITE_URL}/`, changeFrequency: 'monthly', priority: 0.6 }, ...localized({ us: '/us', uk: '/uk' }, 1)]
  for (const s of MENU) {
    entries.push(...localized({ us: sectionPath(s, 'us'), uk: sectionPath(s, 'uk') }, 0.8))
    for (const it of s.items) {
      const paths = Object.fromEntries(it.countries.map((c) => [c, itemPath(s, it, c)]))
      entries.push(...localized(paths, it.status === 'soon' ? 0.5 : 0.7))
    }
  }
  for (const p of POLICIES) entries.push({ url: `${SITE_URL}/${p.slug}`, changeFrequency: 'yearly', priority: 0.2 })
  return entries
}

