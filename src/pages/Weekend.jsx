import { useState } from 'react'
import { useAppData } from '../hooks/useAppData.jsx'
import { getTodayDate } from '../lib/date.js'

export function Weekend() {
  const { data, updateData } = useAppData()
  const tz = data.settings?.timezone
  const today = getTodayDate(tz)

  const [name, setName] = useState('')
  const [description, setDescription] = useState('')
  const [whenToUse, setWhenToUse] = useState('')
  const [template, setTemplate] = useState('')
  const [exampleProblems, setExampleProblems] = useState('')
  const [personalNotes, setPersonalNotes] = useState('')
  const [msg, setMsg] = useState('')

  function onSubmit(e) {
    e.preventDefault()
    setMsg('')
    if (!name.trim()) {
      setMsg('Pattern name is required.')
      return
    }
    const now = new Date().toISOString()
    const examples = exampleProblems
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean)

    const nameLower = name.trim().toLowerCase()
    const hadExisting = (data.patterns || []).some(
      (p) => p.name.trim().toLowerCase() === nameLower,
    )

    updateData((d) => {
      let patternId
      const existing = d.patterns.find((p) => p.name.trim().toLowerCase() === nameLower)
      if (existing) {
        patternId = existing.id
        existing.description = description
        existing.whenToUse = whenToUse
        existing.template = template
        existing.exampleProblems = examples
        existing.personalNotes = personalNotes
        existing.learnedAt = today
        existing.updatedAt = now
      } else {
        patternId = crypto.randomUUID()
        d.patterns.push({
          id: patternId,
          name: name.trim(),
          description,
          whenToUse,
          template,
          exampleProblems: examples,
          personalNotes,
          learnedAt: today,
          createdAt: now,
          updatedAt: now,
        })
      }

      d.sessions.push({
        id: crypto.randomUUID(),
        type: 'Weekend',
        date: today,
        problemIds: [],
        patternIds: [patternId],
        result: 'Completed',
        durationMinutes: null,
        notes: '',
        createdAt: now,
      })
    })

    setMsg(hadExisting ? 'Pattern updated and weekend session saved.' : 'Pattern saved.')
  }

  return (
    <div className="max-w-2xl space-y-8">
      <header className="rounded-4xl bg-mint-soft p-8 sm:p-10 border border-ink-900/5">
        <div className="text-[11px] font-semibold uppercase tracking-widest text-ink-700">
          Weekend
        </div>
        <h1 className="mt-2 text-4xl font-bold text-ink-900 leading-tight">
          Learn a <span className="accent-italic">pattern</span>.
        </h1>
        <p className="text-ink-700 mt-3">
          Capture the technique. Reuse it forever. Matching names update an existing entry.
        </p>
      </header>

      <form onSubmit={onSubmit} className="space-y-5 surface p-6 sm:p-8">
        <Field label="Pattern name">
          <input
            className="input-base"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
            placeholder="e.g. Sliding Window"
          />
        </Field>
        <Field label="Description">
          <textarea
            className="input-base min-h-[80px]"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
          />
        </Field>
        <Field label="When to use">
          <textarea
            className="input-base min-h-[72px]"
            value={whenToUse}
            onChange={(e) => setWhenToUse(e.target.value)}
          />
        </Field>
        <Field label="Template idea">
          <textarea
            className="input-base min-h-[72px]"
            value={template}
            onChange={(e) => setTemplate(e.target.value)}
          />
        </Field>
        <Field label="Example problems (comma-separated)">
          <input
            className="input-base"
            value={exampleProblems}
            onChange={(e) => setExampleProblems(e.target.value)}
          />
        </Field>
        <Field label="Personal notes">
          <textarea
            className="input-base min-h-[72px]"
            value={personalNotes}
            onChange={(e) => setPersonalNotes(e.target.value)}
          />
        </Field>
        {msg ? (
          <div className="rounded-2xl bg-mint-soft px-4 py-3 text-sm text-ink-900 font-semibold">
            {msg}
          </div>
        ) : null}
        <button type="submit" className="btn-dark w-full text-base py-3">
          Save pattern and session →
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
