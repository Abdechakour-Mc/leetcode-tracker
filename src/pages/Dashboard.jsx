import { useMemo } from 'react'
import { Link } from 'react-router-dom'
import { DifficultyChart } from '../components/DifficultyChart.jsx'
import { PatternMasteryList } from '../components/PatternMasteryList.jsx'
import { StatCard } from '../components/StatCard.jsx'
import { StreakChart } from '../components/StreakChart.jsx'
import { useAppData } from '../hooks/useAppData.jsx'
import {
  buildDifficultyDistribution,
  buildStreakSeries,
  computePatternMastery,
} from '../lib/analytics.js'
import { formatDisplayDate, getTodayDate } from '../lib/date.js'
import { getSuggestedMode } from '../lib/schedule.js'

function computeStreak(sessions, todayYmd) {
  const done = new Set(
    sessions
      .filter((s) => s.result === 'Completed' || s.result === 'Partial')
      .map((s) => s.date),
  )
  let streak = 0
  const cur = new Date(todayYmd + 'T12:00:00')
  for (;;) {
    const y = cur.getFullYear()
    const m = String(cur.getMonth() + 1).padStart(2, '0')
    const d = String(cur.getDate()).padStart(2, '0')
    const key = `${y}-${m}-${d}`
    if (done.has(key)) {
      streak++
      cur.setDate(cur.getDate() - 1)
    } else {
      break
    }
  }
  return streak
}

export function Dashboard() {
  const { data } = useAppData()
  const tz = data.settings?.timezone
  const today = getTodayDate(tz)

  const stats = useMemo(() => {
    const problems = data.problems || []
    const solved = problems.filter((p) => p.status === 'Solved')
    const easy = solved.filter((p) => p.difficulty === 'Easy').length
    const medium = solved.filter((p) => p.difficulty === 'Medium').length
    const hard = solved.filter((p) => p.difficulty === 'Hard').length
    const reviews = problems.reduce((n, p) => n + (p.reviewCount ?? 0), 0)
    const never = problems.filter(
      (p) => p.status === 'Solved' && !p.lastReviewedAt,
    ).length
    const avgReview =
      problems.length === 0
        ? 0
        : reviews / Math.max(1, problems.filter((p) => p.status !== 'Archived').length)

    const byPattern = {}
    for (const p of problems) {
      const k = p.pattern || '—'
      byPattern[k] = (byPattern[k] || 0) + 1
    }
    const topPatterns = Object.entries(byPattern)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5)

    const sortedByFirst = [...problems].sort(
      (a, b) => new Date(b.firstSolvedAt || 0) - new Date(a.firstSolvedAt || 0),
    )
    const sortedByReview = [...problems]
      .filter((p) => p.lastReviewedAt)
      .sort(
        (a, b) =>
          new Date(b.lastReviewedAt || 0) - new Date(a.lastReviewedAt || 0),
      )

    const streak = computeStreak(data.sessions || [], today)

    return {
      totalSolved: solved.length,
      easy,
      medium,
      hard,
      reviews,
      neverReviewed: never,
      avgReview: avgReview.toFixed(1),
      streak,
      lastSolved: sortedByFirst[0] ?? null,
      lastReviewed: sortedByReview[0] ?? null,
      topPatterns,
    }
  }, [data.problems, data.sessions, today])

  const streakSeries = useMemo(
    () => buildStreakSeries(data.sessions || [], today, 28),
    [data.sessions, today],
  )
  const difficulty = useMemo(
    () => buildDifficultyDistribution(data.problems || []),
    [data.problems],
  )
  const mastery = useMemo(
    () => computePatternMastery(data.problems || [], data.patterns || []).slice(0, 8),
    [data.problems, data.patterns],
  )

  const mode = getSuggestedMode(today, data.settings?.weeklyPlan)
  const maxPatternCount = Math.max(1, ...stats.topPatterns.map(([, n]) => n))

  return (
    <div className="space-y-10">
      <section className="rounded-4xl bg-ink-900 text-cream-50 p-8 sm:p-12 overflow-hidden relative">
        <div className="absolute -top-12 -right-12 h-56 w-56 rounded-full bg-sun/20 blur-2xl pointer-events-none" />
        <div className="absolute bottom-0 right-10 h-32 w-32 rounded-full bg-coral/20 blur-2xl pointer-events-none" />

        <div className="relative">
          <div className="inline-flex items-center gap-2 rounded-full bg-cream-50/10 px-3 py-1 text-[11px] font-semibold uppercase tracking-widest text-cream-200">
            <span className="h-1.5 w-1.5 rounded-full bg-sun" />
            {formatDisplayDate(today)}
          </div>
          <h1 className="mt-5 text-4xl sm:text-5xl font-bold leading-[1.05] max-w-2xl">
            Today is for{' '}
            <span className="accent-italic text-sun">{mode.label.toLowerCase()}</span>.
          </h1>
          <p className="mt-4 text-cream-200/90 max-w-xl text-base">{mode.hint}</p>
          <div className="mt-7 flex flex-wrap gap-3">
            <Link to={mode.path} className="btn-sun">
              Start now →
            </Link>
            <Link to="/problems" className="btn-light">
              Browse problems
            </Link>
          </div>
        </div>
      </section>

      <section>
        <div className="flex items-end justify-between mb-4">
          <h2 className="text-xl font-bold text-ink-900">
            Your <span className="accent-italic">numbers</span>.
          </h2>
          <span className="text-xs text-ink-500">Live from your data</span>
        </div>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          <StatCard tone="ink" label="Total solved" value={stats.totalSolved} />
          <StatCard tone="mint" label="Easy" value={stats.easy} />
          <StatCard tone="sun" label="Medium" value={stats.medium} />
          <StatCard tone="coral" label="Hard" value={stats.hard} />
          <StatCard label="Total reviews" value={stats.reviews} />
          <StatCard label="Never reviewed" value={stats.neverReviewed} />
          <StatCard label="Avg review / problem" value={stats.avgReview} />
          <StatCard tone="sun" label="Streak (days)" value={stats.streak} hint="Keep it going." />
        </div>
      </section>

      <section className="grid grid-cols-1 xl:grid-cols-2 gap-4">
        <div className="surface p-6 sm:p-8">
          <h2 className="text-xl font-bold text-ink-900 dark:text-cream-50">
            Practice <span className="accent-italic">streak</span>.
          </h2>
          <p className="mt-1 text-sm text-ink-500 dark:text-ink-400">Last 28 days of logged sessions.</p>
          <div className="mt-5">
            <StreakChart series={streakSeries} />
          </div>
        </div>
        <div className="surface p-6 sm:p-8">
          <h2 className="text-xl font-bold text-ink-900 dark:text-cream-50">
            Difficulty <span className="accent-italic">mix</span>.
          </h2>
          <p className="mt-1 text-sm text-ink-500 dark:text-ink-400">Active problems by difficulty.</p>
          <div className="mt-5">
            <DifficultyChart counts={difficulty.counts} total={difficulty.total} />
          </div>
        </div>
      </section>

      <section className="surface p-6 sm:p-8">
        <h2 className="text-xl font-bold text-ink-900 dark:text-cream-50">
          Pattern <span className="accent-italic">mastery</span>.
        </h2>
        <p className="mt-1 text-sm text-ink-500 dark:text-ink-400">
          Score blends solved count, reviews, and redo success.
        </p>
        <div className="mt-5">
          <PatternMasteryList rows={mastery} />
        </div>
      </section>

      <section className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="surface p-6">
          <div className="text-[11px] font-semibold uppercase tracking-widest text-ink-500">
            Last solved
          </div>
          {stats.lastSolved ? (
            <>
              <h3 className="mt-2 text-2xl font-bold text-ink-900 leading-tight">
                {stats.lastSolved.title}
              </h3>
              <p className="mt-2 text-sm text-ink-500">
                {formatDisplayDate(stats.lastSolved.firstSolvedAt)}
              </p>
            </>
          ) : (
            <p className="mt-3 text-ink-500">
              No problems yet —{' '}
              <Link to="/day-a" className="accent-italic text-ink-900 underline decoration-sun decoration-2 underline-offset-4">
                add your first
              </Link>
              .
            </p>
          )}
        </div>
        <div className="rounded-3xl bg-cream-200 p-6 border border-ink-900/5">
          <div className="text-[11px] font-semibold uppercase tracking-widest text-ink-500">
            Last reviewed
          </div>
          {stats.lastReviewed ? (
            <>
              <h3 className="mt-2 text-2xl font-bold text-ink-900 leading-tight">
                {stats.lastReviewed.title}
              </h3>
              <p className="mt-2 text-sm text-ink-500">
                {formatDisplayDate(stats.lastReviewed.lastReviewedAt)}
              </p>
            </>
          ) : (
            <p className="mt-3 text-ink-500">
              No reviews logged yet —{' '}
              <Link to="/day-b" className="accent-italic text-ink-900 underline decoration-coral decoration-2 underline-offset-4">
                try Day B
              </Link>
              .
            </p>
          )}
        </div>
      </section>

      <section className="surface p-6 sm:p-8">
        <div className="flex items-end justify-between mb-5">
          <h2 className="text-xl font-bold text-ink-900">
            Most used <span className="accent-italic">patterns</span>.
          </h2>
          <Link to="/patterns" className="text-sm font-semibold text-ink-700 hover:text-ink-900">
            View all →
          </Link>
        </div>
        {stats.topPatterns.length ? (
          <ul className="space-y-3">
            {stats.topPatterns.map(([name, n], i) => {
              const tones = ['bg-sun', 'bg-coral', 'bg-mint', 'bg-sky', 'bg-plum']
              const tone = tones[i % tones.length]
              const pct = Math.max(8, Math.round((n / maxPatternCount) * 100))
              return (
                <li key={name}>
                  <div className="flex items-baseline justify-between text-sm">
                    <span className="font-semibold text-ink-900 truncate pr-3">{name}</span>
                    <span className="text-ink-500 tabular-nums">{n}</span>
                  </div>
                  <div className="mt-1.5 h-2 rounded-full bg-cream-200 overflow-hidden">
                    <div className={`h-full rounded-full ${tone}`} style={{ width: `${pct}%` }} />
                  </div>
                </li>
              )
            })}
          </ul>
        ) : (
          <p className="text-ink-500 text-sm">Add patterns as you solve problems.</p>
        )}
      </section>
    </div>
  )
}
