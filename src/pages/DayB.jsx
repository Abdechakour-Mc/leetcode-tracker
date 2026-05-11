import { useCallback, useMemo, useState } from 'react'
import { useAppData } from '../hooks/useAppData.jsx'
import { DifficultyBadge } from '../components/Badges.jsx'
import { MarkdownContent } from '../components/MarkdownContent.jsx'
import { formatDisplayDate, getTodayDate } from '../lib/date.js'
import { orderedDayBCandidates, pickDayBWithSkips } from '../lib/picker.js'
import { readDayBSkips, writeDayBSkips } from '../lib/storage.js'

function pickReason(p) {
  if ((p.reviewCount ?? 0) === 0) return 'Never reviewed — highest priority.'
  if (!p.lastReviewedAt) return 'Missing last review date — prioritized.'
  return 'Lowest review count, then oldest last review, then oldest first solve.'
}

export function DayB() {
  const { data, updateData } = useAppData()
  const tz = data.settings?.timezone
  const today = getTodayDate(tz)
  const count = data.settings?.dayBPickCount ?? 2

  const [skips, setSkips] = useState(() => readDayBSkips(today))
  const [reveal, setReveal] = useState({})
  const [outcomes, setOutcomes] = useState({})
  const [done, setDone] = useState(false)

  const dayBCompletedToday = useMemo(
    () =>
      (data.sessions || []).some(
        (s) => s.type === 'DayB' && s.date === today && s.result === 'Completed',
      ),
    [data.sessions, today],
  )

  const ordered = useMemo(
    () => orderedDayBCandidates(data.problems || [], today),
    [data.problems, today],
  )

  const picks = useMemo(() => {
    return pickDayBWithSkips(data.problems || [], today, skips, count)
  }, [data.problems, today, skips, count])

  const replacePick = useCallback(
    (problemId) => {
      const next = [...skips, problemId]
      setSkips(next)
      writeDayBSkips(today, next)
      setReveal({})
      setOutcomes({})
      setDone(false)
    },
    [skips, today],
  )

  function markOutcome(id, success) {
    setOutcomes((o) => ({ ...o, [id]: success ? 'success' : 'fail' }))
  }

  function completeDayB() {
    if (dayBCompletedToday) return
    if (picks.length < count) return
    for (const p of picks) {
      if (!outcomes[p.id]) return
    }
    const now = new Date().toISOString()
    updateData((d) => {
      for (const p of picks) {
        const x = d.problems.find((z) => z.id === p.id)
        if (!x) continue
        const ok = outcomes[p.id] === 'success'
        x.reviewCount = (x.reviewCount ?? 0) + 1
        x.lastReviewedAt = today
        if (ok) x.redoSuccessCount = (x.redoSuccessCount ?? 0) + 1
        else x.redoFailCount = (x.redoFailCount ?? 0) + 1
        x.updatedAt = now
      }
      d.sessions.push({
        id: crypto.randomUUID(),
        type: 'DayB',
        date: today,
        problemIds: picks.map((p) => p.id),
        patternIds: [],
        result: 'Completed',
        durationMinutes: null,
        notes: '',
        createdAt: now,
      })
    })
    setDone(true)
  }

  return (
    <div className="space-y-8 max-w-3xl">
      <header className="rounded-4xl bg-coral-soft p-8 sm:p-10 border border-ink-900/5">
        <div className="text-[11px] font-semibold uppercase tracking-widest text-ink-700">
          Day B
        </div>
        <h1 className="mt-2 text-4xl font-bold text-ink-900 leading-tight">
          Redo from <span className="accent-italic">memory</span>.
        </h1>
        <p className="text-ink-700 mt-3">
          Today&apos;s review: <strong>{count}</strong> problem{count === 1 ? '' : 's'} — deterministic for the day.
        </p>
      </header>

      {!picks.length ? (
        <div className="rounded-3xl bg-sun-soft p-6 text-sm text-ink-900 border border-ink-900/5">
          <span className="accent-italic text-lg">Nothing to redo yet.</span>
          <p className="mt-1">
            No eligible problems (need at least {count} solved problems not first-solved or
            reviewed today).
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {picks.map((p, idx) => (
            <article key={p.id} className="surface p-6 sm:p-7 space-y-4">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <div className="inline-flex items-center gap-2 rounded-full bg-cream-200 px-3 py-1 text-[11px] font-semibold uppercase tracking-widest text-ink-700">
                    Problem {idx + 1}
                  </div>
                  <h2 className="mt-3 text-2xl font-bold text-ink-900">{p.title}</h2>
                  <div className="mt-3 flex flex-wrap gap-2 items-center text-sm text-ink-600">
                    <DifficultyBadge value={p.difficulty} />
                    <span className="chip bg-cream-200 text-ink-700">
                      Pattern: {p.pattern || '—'}
                    </span>
                    <span className="chip bg-cream-200 text-ink-700">
                      Reviews: {p.reviewCount ?? 0}
                    </span>
                    <span className="chip bg-cream-200 text-ink-700">
                      Last: {formatDisplayDate(p.lastReviewedAt) || '—'}
                    </span>
                  </div>
                  <p className="mt-3 text-xs text-ink-500">{pickReason(p)}</p>
                </div>
              </div>

              {reveal[p.id] ? (
                <div className="rounded-2xl bg-cream-100 border border-ink-900/5 p-4 dark:bg-ink-700/60 dark:border-cream-50/10">
                  <div className="text-[11px] font-semibold uppercase tracking-widest text-ink-500 mb-2">
                    Notes
                  </div>
                  <MarkdownContent value={p.notes} />
                </div>
              ) : (
                <button
                  type="button"
                  className="text-sm font-semibold text-ink-900 underline decoration-sun decoration-2 underline-offset-4 hover:decoration-coral"
                  onClick={() => setReveal((r) => ({ ...r, [p.id]: true }))}
                >
                  Reveal notes
                </button>
              )}

              <div className="flex flex-wrap gap-2">
                {p.url ? (
                  <a href={p.url} target="_blank" rel="noreferrer" className="btn-light">
                    Open LeetCode ↗
                  </a>
                ) : null}
                <button
                  type="button"
                  className="btn-pill bg-mint text-white hover:brightness-95"
                  disabled={done || dayBCompletedToday}
                  onClick={() => markOutcome(p.id, true)}
                >
                  ✓ Redone successfully
                </button>
                <button
                  type="button"
                  className="btn-coral"
                  disabled={done || dayBCompletedToday}
                  onClick={() => markOutcome(p.id, false)}
                >
                  ✗ Needs retry
                </button>
                <button
                  type="button"
                  className="btn-ghost"
                  disabled={done || dayBCompletedToday}
                  onClick={() => replacePick(p.id)}
                >
                  Replace this pick
                </button>
              </div>
              {outcomes[p.id] ? (
                <p className="text-xs text-ink-600">
                  Marked as:{' '}
                  <strong className="text-ink-900">
                    {outcomes[p.id] === 'success' ? 'Success' : 'Needs retry'}
                  </strong>
                </p>
              ) : null}
            </article>
          ))}
        </div>
      )}

      <div className="flex items-center gap-3 flex-wrap">
        <button
          type="button"
          onClick={completeDayB}
          disabled={
            done ||
            dayBCompletedToday ||
            picks.length < count ||
            picks.some((p) => !outcomes[p.id])
          }
          className="btn-dark"
        >
          Complete Day B →
        </button>
        {done ? (
          <span className="accent-italic text-mint text-base">
            Session saved. Come back tomorrow.
          </span>
        ) : dayBCompletedToday ? (
          <span className="text-sm text-ink-700 font-semibold">
            Day B already completed today.
          </span>
        ) : null}
      </div>

      <details className="rounded-2xl bg-white border border-ink-900/5 p-4 text-sm text-ink-600">
        <summary className="cursor-pointer font-semibold text-ink-900">
          Candidate queue (debug)
        </summary>
        <ol className="mt-3 list-decimal list-inside space-y-1">
          {ordered.slice(0, 12).map((p) => (
            <li key={p.id}>
              {p.title} — reviews {p.reviewCount ?? 0}
            </li>
          ))}
        </ol>
      </details>
    </div>
  )
}
