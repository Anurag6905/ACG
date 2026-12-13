// A one-event .ics file, so "Add to calendar" works without the booking service.
const stamp = (d: Date) => d.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '')

export function icsFile({ uid, start, minutes, title, description, url }: { uid: string; start: string; minutes: number; title: string; description: string; url?: string }) {
  const s = new Date(start)
  const e = new Date(s.getTime() + minutes * 60000)
  const esc = (t: string) => t.replace(/[\\;,]/g, (m) => `\\${m}`).replace(/\n/g, '\\n')
  return [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Apna Counsellor Global//Booking//EN',
    'BEGIN:VEVENT',
    `UID:${uid}@acg`,
    `DTSTAMP:${stamp(new Date())}`,
    `DTSTART:${stamp(s)}`,
    `DTEND:${stamp(e)}`,
    `SUMMARY:${esc(title)}`,
    `DESCRIPTION:${esc(description)}`,
    ...(url ? [`URL:${url}`, `LOCATION:${url}`] : []),
    'END:VEVENT',
    'END:VCALENDAR',
  ].join('\r\n')
}

export function downloadIcs(name: string, content: string) {
  const a = document.createElement('a')
  a.href = URL.createObjectURL(new Blob([content], { type: 'text/calendar' }))
  a.download = name
  a.click()
  setTimeout(() => URL.revokeObjectURL(a.href), 1000)
}
