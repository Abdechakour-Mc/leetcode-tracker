const DIFFICULTIES = new Set(['Easy', 'Medium', 'Hard'])
const STATUSES = new Set(['Solved', 'Retry', 'Studying', 'Archived'])
const SESSION_TYPES = new Set(['DayA', 'DayB', 'Weekend', 'Review'])
const SESSION_RESULTS = new Set(['Completed', 'Partial', 'Failed', 'Skipped'])

const DATE_RE = /^\d{4}-\d{2}-\d{2}$/

function isIsoLike(s) {
  if (typeof s !== 'string') return false
  if (DATE_RE.test(s)) return true
  const t = Date.parse(s)
  return !Number.isNaN(t)
}

export function validateAppData(raw) {
  const errors = []
  if (!raw || typeof raw !== 'object') {
    errors.push('Root must be an object')
    return { ok: false, errors, data: null }
  }
  if (raw.version == null) errors.push('Missing version')
  if (!Array.isArray(raw.problems)) errors.push('problems must be an array')
  if (!Array.isArray(raw.patterns)) errors.push('patterns must be an array')
  if (!Array.isArray(raw.sessions)) errors.push('sessions must be an array')

  const ids = new Set()
  if (Array.isArray(raw.problems)) {
    for (const p of raw.problems) {
      if (!p || typeof p !== 'object') {
        errors.push('Invalid problem entry')
        continue
      }
      if (!p.id || typeof p.id !== 'string') errors.push('Problem missing id')
      else if (ids.has(p.id)) errors.push(`Duplicate problem id: ${p.id}`)
      else ids.add(p.id)
      if (p.difficulty != null && !DIFFICULTIES.has(p.difficulty)) {
        errors.push(`Invalid difficulty for ${p.id ?? '?'}`)
      }
      if (p.status != null && !STATUSES.has(p.status)) {
        errors.push(`Invalid status for ${p.id ?? '?'}`)
      }
      if (p.reviewCount != null && typeof p.reviewCount !== 'number') {
        errors.push(`reviewCount must be number for ${p.id ?? '?'}`)
      }
      if (p.firstSolvedAt != null && !isIsoLike(String(p.firstSolvedAt))) {
        errors.push(`Invalid firstSolvedAt for ${p.id ?? '?'}`)
      }
      if (p.lastReviewedAt != null && !isIsoLike(String(p.lastReviewedAt))) {
        errors.push(`Invalid lastReviewedAt for ${p.id ?? '?'}`)
      }
    }
  }

  if (Array.isArray(raw.patterns)) {
    const pids = new Set()
    for (const pat of raw.patterns) {
      if (!pat || typeof pat !== 'object') {
        errors.push('Invalid pattern entry')
        continue
      }
      if (!pat.id || typeof pat.id !== 'string') errors.push('Pattern missing id')
      else if (pids.has(pat.id)) errors.push(`Duplicate pattern id: ${pat.id}`)
      else pids.add(pat.id)
    }
  }

  if (Array.isArray(raw.sessions)) {
    for (const s of raw.sessions) {
      if (!s || typeof s !== 'object') {
        errors.push('Invalid session entry')
        continue
      }
      if (s.type != null && !SESSION_TYPES.has(s.type)) {
        errors.push(`Invalid session type: ${s.type}`)
      }
      if (s.result != null && !SESSION_RESULTS.has(s.result)) {
        errors.push(`Invalid session result: ${s.result}`)
      }
    }
  }

  if (errors.length) return { ok: false, errors, data: null }
  return { ok: true, errors: [], data: raw }
}
