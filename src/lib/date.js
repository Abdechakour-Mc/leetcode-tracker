const DATE_RE = /^\d{4}-\d{2}-\d{2}$/

export function isValidDateString(s) {
  if (typeof s !== 'string' || !DATE_RE.test(s)) return false
  const d = new Date(s + 'T12:00:00')
  return !Number.isNaN(d.getTime())
}

export function getTodayDate(timezone) {
  try {
    const fmt = new Intl.DateTimeFormat('en-CA', {
      timeZone: timezone,
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    })
    const parts = fmt.formatToParts(new Date())
    const y = parts.find((p) => p.type === 'year')?.value
    const m = parts.find((p) => p.type === 'month')?.value
    const d = parts.find((p) => p.type === 'day')?.value
    if (y && m && d) return `${y}-${m}-${d}`
  } catch {
    /* fall through */
  }
  return new Date().toISOString().slice(0, 10)
}

export function formatDisplayDate(isoDate) {
  if (!isoDate || typeof isoDate !== 'string') return '—'
  const d = new Date(isoDate.includes('T') ? isoDate : isoDate + 'T12:00:00')
  if (Number.isNaN(d.getTime())) return isoDate
  return d.toLocaleDateString(undefined, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  })
}
