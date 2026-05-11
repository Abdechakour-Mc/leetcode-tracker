import { useState } from 'react'
import { useAppData } from '../hooks/useAppData.jsx'
import { getTodayDate } from '../lib/date.js'
import { findProblemByUrlOrSlug, parseLeetCodeUrl } from '../lib/leetcode.js'

const difficulties = ['Easy', 'Medium', 'Hard']

export function DayA() {
  const { data, updateData } = useAppData()
  const tz = data.settings?.timezone
  const today = getTodayDate(tz)

  const [title, setTitle] = useState('')
  const [url, setUrl] = useState('')
  const [difficulty, setDifficulty] = useState('Medium')
  const [pattern, setPattern] = useState('')
  const [tags, setTags] = useState('')
  const [timeSpent, setTimeSpent] = useState('')
  const [solved, setSolved] = useState(true)
  const [notes, setNotes] = useState('')
  const [mistakes, setMistakes] = useState('')
  const [keyIdea, setKeyIdea] = useState('')
  const [solutionCode, setSolutionCode] = useState('')
  const [message, setMessage] = useState('')

  function onSubmit(e) {
    e.preventDefault()
    setMessage('')
    if (!title.trim() && !url.trim()) {
      setMessage('Enter a title or a LeetCode URL.')
      return
    }
    const now = new Date().toISOString()
    const parsed = parseLeetCodeUrl(url)
    const finalTitle =
      title.trim() ||
      (parsed.slug ? parsed.slug.replace(/-/g, ' ') : 'Untitled problem')
    const finalUrl = parsed.normalized || url.trim()
    const tagList = tags
      .split(',')
      .map((t) => t.trim())
      .filter(Boolean)

    const existing = findProblemByUrlOrSlug(data.problems || [], url || finalUrl)

    updateData((d) => {
      let problemId
      if (existing) {
        const p = d.problems.find((x) => x.id === existing.id)
        if (!p) return
        problemId = p.id
        p.title = finalTitle
        p.url = finalUrl || p.url
        p.slug = parsed.slug || p.slug
        if (parsed.leetcodeId != null) p.leetcodeId = parsed.leetcodeId
        p.difficulty = difficulty
        p.pattern = pattern.trim()
        p.tags = tagList
        p.notes = notes
        p.mistakes = mistakes
        p.keyIdea = keyIdea
        p.solutionCode = solutionCode
        p.status = solved ? 'Solved' : 'Retry'
        if (!p.firstSolvedAt) p.firstSolvedAt = today
        p.updatedAt = now
      } else {
        problemId = crypto.randomUUID()
        d.problems.push({
          id: problemId,
          leetcodeId: parsed.leetcodeId,
          title: finalTitle,
          slug: parsed.slug || '',
          url: finalUrl,
          difficulty,
          pattern: pattern.trim(),
          tags: tagList,
          status: solved ? 'Solved' : 'Retry',
          firstSolvedAt: today,
          lastReviewedAt: null,
          reviewCount: 0,
          redoSuccessCount: 0,
          redoFailCount: 0,
          notes,
          mistakes,
          keyIdea,
          solutionCode,
          createdAt: now,
          updatedAt: now,
        })
      }

      const duration = timeSpent ? Number(timeSpent) : null
      d.sessions.push({
        id: crypto.randomUUID(),
        type: 'DayA',
        date: today,
        problemIds: [problemId],
        patternIds: [],
        result: solved ? 'Completed' : 'Partial',
        durationMinutes: Number.isFinite(duration) ? duration : null,
        notes: notes || '',
        createdAt: now,
      })
    })

    setMessage(existing ? 'Updated existing problem (matched URL/slug).' : 'Saved new problem.')
    setTitle('')
    setUrl('')
    setTags('')
    setTimeSpent('')
    setNotes('')
    setMistakes('')
    setKeyIdea('')
    setSolutionCode('')
  }

  return (
    <div className="max-w-2xl space-y-8">
      <header className="rounded-4xl bg-sun-soft p-8 sm:p-10 border border-ink-900/5">
        <div className="text-[11px] font-semibold uppercase tracking-widest text-ink-700">
          Day A
        </div>
        <h1 className="mt-2 text-4xl font-bold text-ink-900 leading-tight">
          Log a <span className="accent-italic">new</span> problem.
        </h1>
        <p className="text-ink-700 mt-3 max-w-md">
          Capture today&apos;s solve. Notes are gold — your future self will thank you.
        </p>
      </header>

      <form onSubmit={onSubmit} className="space-y-5 surface p-6 sm:p-8">
        <Field label="Problem title">
          <input
            className="input-base"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g. Two Sum"
          />
        </Field>
        <Field label="LeetCode URL">
          <input
            className="input-base"
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            placeholder="https://leetcode.com/problems/…"
          />
        </Field>
        <div className="grid grid-cols-2 gap-3">
          <Field label="Difficulty">
            <select
              className="input-base"
              value={difficulty}
              onChange={(e) => setDifficulty(e.target.value)}
            >
              {difficulties.map((d) => (
                <option key={d} value={d}>
                  {d}
                </option>
              ))}
            </select>
          </Field>
          <Field label="Time spent (min)">
            <input
              type="number"
              min={0}
              className="input-base"
              value={timeSpent}
              onChange={(e) => setTimeSpent(e.target.value)}
            />
          </Field>
        </div>
        <Field label="Pattern">
          <input
            className="input-base"
            value={pattern}
            onChange={(e) => setPattern(e.target.value)}
          />
        </Field>
        <Field label="Tags (comma-separated)">
          <input
            className="input-base"
            value={tags}
            onChange={(e) => setTags(e.target.value)}
          />
        </Field>
        <label className="flex items-center gap-3 rounded-2xl bg-cream-100 px-4 py-3 text-sm text-ink-900 cursor-pointer">
          <input
            type="checkbox"
            checked={solved}
            onChange={(e) => setSolved(e.target.checked)}
            className="h-4 w-4 accent-ink-900"
          />
          <span className="font-semibold">I solved it</span>
          <span className="text-ink-500">— uncheck if it&apos;s a partial / retry.</span>
        </label>
        <Field label="Notes">
          <textarea
            className="input-base min-h-[88px]"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
          />
        </Field>
        <Field label="Mistakes">
          <textarea
            className="input-base min-h-[72px]"
            value={mistakes}
            onChange={(e) => setMistakes(e.target.value)}
          />
        </Field>
        <Field label="Key idea">
          <textarea
            className="input-base min-h-[72px]"
            value={keyIdea}
            onChange={(e) => setKeyIdea(e.target.value)}
          />
        </Field>
        <Field label="Solution code">
          <textarea
            className="input-base min-h-[120px] font-mono text-xs"
            value={solutionCode}
            onChange={(e) => setSolutionCode(e.target.value)}
            placeholder="Paste your final solution here…"
          />
        </Field>
        {message ? (
          <div className="rounded-2xl bg-mint-soft px-4 py-3 text-sm text-ink-900 font-semibold">
            {message}
          </div>
        ) : null}
        <button type="submit" className="btn-dark w-full text-base py-3">
          Save problem and session →
        </button>
      </form>
    </div>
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
