export function hashString(input) {
  let hash = 0
  for (let i = 0; i < input.length; i++) {
    hash = (Math.imul(31, hash) + input.charCodeAt(i)) | 0
  }
  return Math.abs(hash)
}

export function pickDayBProblems(problems, today, count = 2) {
  const candidates = problems.filter((p) => {
    if (p.status !== 'Solved') return false
    if (p.firstSolvedAt === today) return false
    if (p.lastReviewedAt === today) return false
    return true
  })

  return candidates
    .map((p) => ({
      ...p,
      reviewScore: p.reviewCount ?? 0,
      lastReviewedScore: p.lastReviewedAt
        ? new Date(p.lastReviewedAt).getTime()
        : 0,
      tieBreaker: hashString(`${today}:${p.id}`),
    }))
    .sort((a, b) => {
      if (a.reviewScore !== b.reviewScore) {
        return a.reviewScore - b.reviewScore
      }

      if (a.lastReviewedScore !== b.lastReviewedScore) {
        return a.lastReviewedScore - b.lastReviewedScore
      }

      const aSolved = new Date(a.firstSolvedAt).getTime()
      const bSolved = new Date(b.firstSolvedAt).getTime()

      if (aSolved !== bSolved) {
        return aSolved - bSolved
      }

      return a.tieBreaker - b.tieBreaker
    })
    .slice(0, count)
}

export function orderedDayBCandidates(problems, today) {
  const candidates = problems.filter((p) => {
    if (p.status !== 'Solved') return false
    if (p.firstSolvedAt === today) return false
    if (p.lastReviewedAt === today) return false
    return true
  })

  return candidates
    .map((p) => ({
      ...p,
      reviewScore: p.reviewCount ?? 0,
      lastReviewedScore: p.lastReviewedAt
        ? new Date(p.lastReviewedAt).getTime()
        : 0,
      tieBreaker: hashString(`${today}:${p.id}`),
    }))
    .sort((a, b) => {
      if (a.reviewScore !== b.reviewScore) {
        return a.reviewScore - b.reviewScore
      }
      if (a.lastReviewedScore !== b.lastReviewedScore) {
        return a.lastReviewedScore - b.lastReviewedScore
      }
      const aSolved = new Date(a.firstSolvedAt).getTime()
      const bSolved = new Date(b.firstSolvedAt).getTime()
      if (aSolved !== bSolved) {
        return aSolved - bSolved
      }
      return a.tieBreaker - b.tieBreaker
    })
}

export function pickDayBWithSkips(problems, today, skipIds, count = 2) {
  const skip = new Set(skipIds)
  return orderedDayBCandidates(problems, today)
    .filter((p) => !skip.has(p.id))
    .slice(0, count)
}
