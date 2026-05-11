import { useMemo, useState } from 'react'
import { MarkdownContent } from '../components/MarkdownContent.jsx'
import { ConfirmModal } from '../components/ConfirmModal.jsx'
import { ProblemTable } from '../components/ProblemTable.jsx'
import { useAppData } from '../hooks/useAppData.jsx'
import { getReviewHistoryForProblem } from '../lib/analytics.js'
import { formatDisplayDate, getTodayDate } from '../lib/date.js'

const difficulties = ['Easy', 'Medium', 'Hard']
const statuses = ['Solved', 'Retry', 'Studying', 'Archived']

function emptyProblem() {
  return {
    title: '',
    url: '',
    difficulty: 'Medium',
    pattern: '',
    tags: '',
    status: 'Solved',
    notes: '',
    mistakes: '',
    keyIdea: '',
    solutionCode: '',
  }
}

export function Problems() {
  const { data, updateData } = useAppData()
  const tz = data.settings?.timezone
  const today = getTodayDate(tz)

  const [q, setQ] = useState('')
  const [diff, setDiff] = useState('')
  const [patternQ, setPatternQ] = useState('')
  const [reviewFilter, setReviewFilter] = useState('')
  const [status, setStatus] = useState('')
  const [sort, setSort] = useState('firstSolved')

  const [editor, setEditor] = useState(null)
  const [form, setForm] = useState(emptyProblem)
  const [deleteTarget, setDeleteTarget] = useState(null)

  const patterns = useMemo(() => {
    const s = new Set()
    for (const p of data.problems || []) {
      if (p.pattern) s.add(p.pattern)
    }
    return [...s].sort()
  }, [data.problems])

  const filtered = useMemo(() => {
    let list = [...(data.problems || [])]
    if (q.trim()) {
      const qq = q.trim().toLowerCase()
      list = list.filter((p) => (p.title || '').toLowerCase().includes(qq))
    }
    if (diff) list = list.filter((p) => p.difficulty === diff)
    if (patternQ.trim()) {
      const pq = patternQ.trim().toLowerCase()
      list = list.filter((p) => (p.pattern || '').toLowerCase().includes(pq))
    }
    if (status) list = list.filter((p) => p.status === status)
    if (reviewFilter === '0') list = list.filter((p) => (p.reviewCount ?? 0) === 0)
    if (reviewFilter === '1+') list = list.filter((p) => (p.reviewCount ?? 0) >= 1)

    list.sort((a, b) => {
      if (sort === 'firstSolved') {
        return (
          new Date(b.firstSolvedAt || 0).getTime() - new Date(a.firstSolvedAt || 0).getTime()
        )
      }
      if (sort === 'lastReviewed') {
        const bt = b.lastReviewedAt ? new Date(b.lastReviewedAt).getTime() : 0
        const at = a.lastReviewedAt ? new Date(a.lastReviewedAt).getTime() : 0
        return bt - at
      }
      return (b.reviewCount ?? 0) - (a.reviewCount ?? 0)
    })
    return list
  }, [data.problems, q, diff, patternQ, status, reviewFilter, sort])

  function openNew() {
    setEditor('new')
    setForm(emptyProblem())
  }

  function openEdit(p) {
    setEditor(p.id)
    setForm({
      title: p.title || '',
      url: p.url || '',
      difficulty: p.difficulty || 'Medium',
      pattern: p.pattern || '',
      tags: Array.isArray(p.tags) ? p.tags.join(', ') : '',
      status: p.status || 'Solved',
      notes: p.notes || '',
      mistakes: p.mistakes || '',
      keyIdea: p.keyIdea || '',
      solutionCode: p.solutionCode || '',
    })
  }

  const reviewHistory = useMemo(() => {
    if (!editor || editor === 'new') return []
    return getReviewHistoryForProblem(data.sessions || [], editor)
  }, [data.sessions, editor])

  function saveProblem() {
    const tags = form.tags
      .split(',')
      .map((t) => t.trim())
      .filter(Boolean)
    const now = new Date().toISOString()
    if (editor === 'new') {
      const id = crypto.randomUUID()
      updateData((d) => {
        d.problems.push({
          id,
          leetcodeId: null,
          title: form.title.trim(),
          slug: '',
          url: form.url.trim(),
          difficulty: form.difficulty,
          pattern: form.pattern.trim(),
          tags,
          status: form.status,
          firstSolvedAt: today,
          lastReviewedAt: null,
          reviewCount: 0,
          redoSuccessCount: 0,
          redoFailCount: 0,
          notes: form.notes,
          mistakes: form.mistakes,
          keyIdea: form.keyIdea,
          solutionCode: form.solutionCode,
          createdAt: now,
          updatedAt: now,
        })
      })
    } else if (editor) {
      updateData((d) => {
        const p = d.problems.find((x) => x.id === editor)
        if (!p) return
        p.title = form.title.trim()
        p.url = form.url.trim()
        p.difficulty = form.difficulty
        p.pattern = form.pattern.trim()
        p.tags = tags
        p.status = form.status
        p.notes = form.notes
        p.mistakes = form.mistakes
        p.keyIdea = form.keyIdea
        p.solutionCode = form.solutionCode
        p.updatedAt = now
      })
    }
    setEditor(null)
  }

  function markReviewed(p) {
    const now = new Date().toISOString()
    updateData((d) => {
      const x = d.problems.find((z) => z.id === p.id)
      if (!x) return
      x.reviewCount = (x.reviewCount ?? 0) + 1
      x.lastReviewedAt = today
      x.updatedAt = now
      d.sessions.push({
        id: crypto.randomUUID(),
        type: 'Review',
        date: today,
        problemIds: [p.id],
        patternIds: [],
        result: 'Completed',
        durationMinutes: null,
        notes: 'Manual review from Problems page',
        createdAt: now,
      })
    })
  }

  function archiveProblem(p) {
    updateData((d) => {
      const x = d.problems.find((z) => z.id === p.id)
      if (!x) return
      x.status = 'Archived'
      x.updatedAt = new Date().toISOString()
    })
  }

  function confirmDelete() {
    if (!deleteTarget) return
    const id = deleteTarget.id
    updateData((d) => {
      d.problems = d.problems.filter((x) => x.id !== id)
    })
    setDeleteTarget(null)
  }

  return (
    <div className="space-y-8">
      <header className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
        <div>
          <div className="text-[11px] font-semibold uppercase tracking-widest text-ink-500">
            Library
          </div>
          <h1 className="mt-1 text-4xl font-bold text-ink-900">
            Your <span className="accent-italic">problems</span>.
          </h1>
          <p className="text-ink-600 mt-2">A log of everything you have solved.</p>
        </div>
        <button type="button" onClick={openNew} className="btn-dark">
          + Add problem
        </button>
      </header>

      <div className="rounded-3xl bg-white border border-ink-900/5 p-4 sm:p-5">
        <div className="flex flex-wrap gap-3 items-end">
          <FilterField label="Search">
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              className="input-base min-w-[200px]"
              placeholder="Title…"
            />
          </FilterField>
          <FilterField label="Difficulty">
            <select
              value={diff}
              onChange={(e) => setDiff(e.target.value)}
              className="input-base"
            >
              <option value="">All</option>
              {difficulties.map((d) => (
                <option key={d} value={d}>
                  {d}
                </option>
              ))}
            </select>
          </FilterField>
          <FilterField label="Pattern contains">
            <input
              value={patternQ}
              onChange={(e) => setPatternQ(e.target.value)}
              className="input-base min-w-[160px]"
              list="pattern-list"
            />
            <datalist id="pattern-list">
              {patterns.map((p) => (
                <option key={p} value={p} />
              ))}
            </datalist>
          </FilterField>
          <FilterField label="Reviews">
            <select
              value={reviewFilter}
              onChange={(e) => setReviewFilter(e.target.value)}
              className="input-base"
            >
              <option value="">Any</option>
              <option value="0">0 reviews</option>
              <option value="1+">1+ reviews</option>
            </select>
          </FilterField>
          <FilterField label="Status">
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value)}
              className="input-base"
            >
              <option value="">All</option>
              {statuses.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </FilterField>
          <FilterField label="Sort">
            <select
              value={sort}
              onChange={(e) => setSort(e.target.value)}
              className="input-base"
            >
              <option value="firstSolved">First solved</option>
              <option value="lastReviewed">Last reviewed</option>
              <option value="reviews">Review count</option>
            </select>
          </FilterField>
        </div>
      </div>

      <ProblemTable
        rows={filtered}
        onEdit={openEdit}
        onDelete={(p) => setDeleteTarget(p)}
        onMarkReviewed={markReviewed}
        onArchive={archiveProblem}
      />

      {editor ? (
        <div className="fixed inset-0 z-40 flex items-center justify-center p-4">
          <button
            type="button"
            className="absolute inset-0 bg-ink-900/50 backdrop-blur-sm"
            aria-label="Close"
            onClick={() => setEditor(null)}
          />
          <div className="relative z-10 w-full max-w-2xl rounded-3xl bg-white dark:bg-ink-800 p-7 border border-ink-900/5 dark:border-cream-50/10 max-h-[90vh] overflow-y-auto">
            <h2 className="text-2xl font-bold text-ink-900">
              {editor === 'new' ? 'New problem' : 'Edit problem'}
            </h2>
            <div className="mt-5 space-y-4 text-sm">
              <Field label="Title">
                <input
                  className="input-base"
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                />
              </Field>
              <Field label="LeetCode URL">
                <input
                  className="input-base"
                  value={form.url}
                  onChange={(e) => setForm({ ...form, url: e.target.value })}
                />
              </Field>
              <div className="grid grid-cols-2 gap-3">
                <Field label="Difficulty">
                  <select
                    className="input-base"
                    value={form.difficulty}
                    onChange={(e) => setForm({ ...form, difficulty: e.target.value })}
                  >
                    {difficulties.map((d) => (
                      <option key={d} value={d}>
                        {d}
                      </option>
                    ))}
                  </select>
                </Field>
                <Field label="Status">
                  <select
                    className="input-base"
                    value={form.status}
                    onChange={(e) => setForm({ ...form, status: e.target.value })}
                  >
                    {statuses.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                </Field>
              </div>
              <Field label="Pattern">
                <input
                  className="input-base"
                  value={form.pattern}
                  onChange={(e) => setForm({ ...form, pattern: e.target.value })}
                />
              </Field>
              <Field label="Tags (comma-separated)">
                <input
                  className="input-base"
                  value={form.tags}
                  onChange={(e) => setForm({ ...form, tags: e.target.value })}
                />
              </Field>
              <Field label="Notes (Markdown)">
                <textarea
                  className="input-base min-h-[80px] font-mono text-xs"
                  value={form.notes}
                  onChange={(e) => setForm({ ...form, notes: e.target.value })}
                />
                <div className="mt-2 rounded-2xl border border-ink-900/5 dark:border-cream-50/10 p-3">
                  <MarkdownContent value={form.notes} />
                </div>
              </Field>
              <Field label="Mistakes (Markdown)">
                <textarea
                  className="input-base min-h-[64px] font-mono text-xs"
                  value={form.mistakes}
                  onChange={(e) => setForm({ ...form, mistakes: e.target.value })}
                />
                <div className="mt-2 rounded-2xl border border-ink-900/5 dark:border-cream-50/10 p-3">
                  <MarkdownContent value={form.mistakes} />
                </div>
              </Field>
              <Field label="Key idea (Markdown)">
                <textarea
                  className="input-base min-h-[64px] font-mono text-xs"
                  value={form.keyIdea}
                  onChange={(e) => setForm({ ...form, keyIdea: e.target.value })}
                />
                <div className="mt-2 rounded-2xl border border-ink-900/5 dark:border-cream-50/10 p-3">
                  <MarkdownContent value={form.keyIdea} />
                </div>
              </Field>
              <Field label="Solution code">
                <textarea
                  className="input-base min-h-[120px] font-mono text-xs"
                  value={form.solutionCode}
                  onChange={(e) => setForm({ ...form, solutionCode: e.target.value })}
                  placeholder="Paste your final solution here…"
                />
              </Field>
              {editor !== 'new' ? (
                <section className="rounded-2xl border border-ink-900/5 dark:border-cream-50/10 p-4">
                  <div className="text-[11px] font-semibold uppercase tracking-widest text-ink-500">
                    Review history
                  </div>
                  {reviewHistory.length ? (
                    <ul className="mt-2 space-y-2 text-sm">
                      {reviewHistory.map((entry) => (
                        <li
                          key={`${entry.date}-${entry.type}-${entry.result}`}
                          className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-cream-50 px-3 py-2 dark:bg-ink-700/60"
                        >
                          <span className="font-medium text-ink-900 dark:text-cream-50">
                            {formatDisplayDate(entry.date)}
                          </span>
                          <span className="text-ink-500 dark:text-ink-400">
                            {entry.type} · {entry.result}
                          </span>
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="mt-2 text-sm text-ink-500 dark:text-ink-400">
                      No review sessions logged yet.
                    </p>
                  )}
                </section>
              ) : null}
            </div>
            <div className="mt-7 flex justify-end gap-2">
              <button type="button" className="btn-light" onClick={() => setEditor(null)}>
                Cancel
              </button>
              <button type="button" className="btn-dark" onClick={saveProblem}>
                Save
              </button>
            </div>
          </div>
        </div>
      ) : null}

      <ConfirmModal
        open={!!deleteTarget}
        title="Delete problem?"
        confirmLabel="Delete"
        danger
        onCancel={() => setDeleteTarget(null)}
        onConfirm={confirmDelete}
      >
        {deleteTarget ? (
          <span>
            Remove <strong>{deleteTarget.title}</strong>? This cannot be undone.
          </span>
        ) : null}
      </ConfirmModal>
    </div>
  )
}

function FilterField({ label, children }) {
  return (
    <label className="flex flex-col gap-1.5">
      <span className="text-[11px] font-semibold uppercase tracking-widest text-ink-500">
        {label}
      </span>
      {children}
    </label>
  )
}

function Field({ label, children }) {
  return (
    <label className="block">
      <span className="text-[11px] font-semibold uppercase tracking-widest text-ink-500">
        {label}
      </span>
      <div className="mt-1.5">{children}</div>
    </label>
  )
}
