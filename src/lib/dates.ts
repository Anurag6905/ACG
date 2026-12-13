// Time zone helpers with no extra libraries.

export const isEmail = (v: string) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim())

/** The browser's IANA time zone, e.g. "America/Chicago". */
export function browserTimeZone(): string {
  try {
    return Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC'
  } catch {
    return 'UTC'
  }
}

/** Minutes a zone is ahead of UTC at a given instant. */
function offsetMinutes(zone: string, at: Date): number {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone: zone,
    hourCycle: 'h23',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  }).formatToParts(at)
  const n = (t: string) => Number(parts.find((p) => p.type === t)?.value)
  const asUtc = Date.UTC(n('year'), n('month') - 1, n('day'), n('hour'), n('minute'), n('second'))
  return Math.round((asUtc - at.getTime()) / 60000)
}

/** The UTC instant of a wall-clock time ("18:30") on a date ("2027-01-14") in a zone. */
export function zonedTimeToUtc(date: string, time: string, zone: string): Date {
  const [y, m, d] = date.split('-').map(Number)
  const [hh, mm] = time.split(':').map(Number)
  const guess = Date.UTC(y, m - 1, d, hh, mm)
  let utc = guess - offsetMinutes(zone, new Date(guess)) * 60000
  utc = guess - offsetMinutes(zone, new Date(utc)) * 60000 // second pass handles DST edges
  return new Date(utc)
}

/** The calendar date (YYYY-MM-DD) of an instant in a zone. */
export function dateInZone(at: Date, zone: string): string {
  return new Intl.DateTimeFormat('en-CA', { timeZone: zone, year: 'numeric', month: '2-digit', day: '2-digit' }).format(at)
}

/** "Tue 15 Dec" in the given zone. */
export function dayLabel(iso: string, zone: string, locale = 'en-GB'): string {
  return new Date(iso).toLocaleDateString(locale, { timeZone: zone, weekday: 'short', day: 'numeric', month: 'short' })
}

/** "6:30 pm" in the given zone. */
export function timeLabel(iso: string, zone: string, locale = 'en-GB'): string {
  return new Date(iso)
    .toLocaleTimeString(locale, { timeZone: zone, hour: 'numeric', minute: '2-digit', hour12: true })
    .replace(/\s?([ap])\.?m\.?/i, ' $1m')
    .toLowerCase()
}

/** A readable zone name, e.g. "Eastern Standard Time" or "UK time". */
export function zoneName(zone: string, at = new Date()): string {
  if (zone === 'Europe/London') return 'UK time'
  try {
    const name = new Intl.DateTimeFormat('en-US', { timeZone: zone, timeZoneName: 'long' }).formatToParts(at).find((p) => p.type === 'timeZoneName')?.value
    if (name && !/^GMT[+-]/.test(name)) return name
  } catch {
    /* unknown zone */
  }
  const city = zone.split('/').pop()?.replace(/_/g, ' ')
  return city ? `${city} time` : zone
}

/** "today", "tomorrow", "in 3 days", in the given zone. */
export function relativeDay(iso: string, zone: string, now = new Date()): string {
  const a = Date.parse(dateInZone(now, zone))
  const b = Date.parse(dateInZone(new Date(iso), zone))
  const days = Math.round((b - a) / 86400000)
  if (days < 0) return 'past'
  if (days === 0) return 'today'
  if (days === 1) return 'tomorrow'
  return `in ${days} days`
}
