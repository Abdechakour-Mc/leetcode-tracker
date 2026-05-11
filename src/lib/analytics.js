const REVIEW_SESSION_TYPES = new Set(['DayB', 'Review'])

export function buildStreakSeries(sessions, todayYmd, days = 28) {
  const active = new Set(
    (sessions || [])
      .filter((s) => s.result === 'Completed' || s.result === 'Partial')
      .map((s) => s.date),
  )
  const series = []
  const cursor = new Date(`${todayYmd}T12:00:00`)
  for (let i = days - 1; i >= 0; i--) {
    const d = new Date(cursor)
    d.setDate(cursor.getDate() - i)
    const y = d.getFullYear()
    const m = String(d.getMonth() + 1).padStart(2, '0')
    const day = String(d.getDate()).padStart(2, '0')
    const key = `${y}-${m}-${day}`
    series.push({
      date: key,
      label: d.toLocaleDateString(undefined, { month: 'short', day: 'numeric' }),
      active: active.has(key),
    })
  }
  return series
}

export function buildDifficultyDistribution(problems) {
  const counts = { Easy: 0, Medium: 0, Hard: 0 }
  for (const p of problems || []) {
    if (p.status === 'Archived') continue
    if (counts[p.difficulty] != null) counts[p.difficulty] += 1
  }
  const total = counts.Easy + counts.Medium + counts.Hard
  return { counts, total }
}

export function computePatternMastery(problems, patterns) {
  const byPattern = {}
  for (const p of problems || []) {
    if (p.status === 'Archived') continue
    const key = p.pattern?.trim()
    if (!key) continue
    if (!byPattern[key]) {
      byPattern[key] = {
        solved: 0,
        reviews: 0,
        redoSuccess: 0,
        redoFail: 0,
      }
    }
    const row = byPattern[key]
    if (p.status === 'Solved') row.solved += 1
    row.reviews += p.reviewCount ?? 0
    row.redoSuccess += p.redoSuccessCount ?? 0
    row.redoFail += p.redoFailCount ?? 0
  }

  const names = new Set([
  ...(patterns || []).map((p) => p.name),
  ...Object.keys(byPattern),
  ])

  return [...names]
    .sort((a, b) => a.localeCompare(b))
    .map((name) => {
      const row = byPattern[name] || {
        solved: 0,
        reviews: 0,
        redoSuccess: 0,
        redoFail: 0,
      }
      const attempts = row.redoSuccess + row.redoFail
      const redoRate = attempts ? row.redoSuccess / attempts : 0
      const reviewScore = Math.min(30, row.reviews * 4)
      const solvedScore = Math.min(40, row.solved * 8)
      const redoScore = Math.round(redoRate * 30)
      const score = Math.min(100, solvedScore + reviewScore + redoScore)
      return { name, ...row, score }
    })
    .sort((a, b) => b.score - a.score)
}

export function getReviewHistoryForProblem(sessions, problemId) {
  const rows = []
  for (const session of sessions || []) {
    if (!REVIEW_SESSION_TYPES.has(session.type)) continue
    if (!(session.problemIds || []).includes(problemId)) continue
    rows.push({
      date: session.date,
      type: session.type,
      result: session.result,
      notes: session.notes || '',
    })
  }
  return rows.sort((a, b) => b.date.localeCompare(a.date))
}
