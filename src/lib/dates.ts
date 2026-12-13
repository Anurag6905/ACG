// Next N bookable days (skipping Sundays), labelled like "Tue 15 Dec".
export function nextBookableDays(count = 4, from = new Date()): { iso: string; label: string }[] {
  const out: { iso: string; label: string }[] = []
  const d = new Date(from)
  d.setHours(12, 0, 0, 0)
  while (out.length < count) {
    d.setDate(d.getDate() + 1)
    if (d.getDay() === 0) continue
    out.push({
      iso: d.toISOString().slice(0, 10),
      label: d.toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' }),
    })
  }
  return out
}

export const isEmail = (v: string) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim())
