import { useMemo, useState } from 'react'
import { useAppData } from '../hooks/useAppData.jsx'
import { computePatternMastery } from '../lib/analytics.js'
import { PatternCard } from '../components/PatternCard.jsx'
import { ConfirmModal } from '../components/ConfirmModal.jsx'

function emptyPattern() {
  return {
    name: '',
    description: '',
    whenToUse: '',
    template: '',
    exampleProblems: '',
    personalNotes: '',
  }
}

export function Patterns() {
  const { data, updateData } = useAppData()
  const [q, setQ] = useState('')
  const [editor, setEditor] = useState(null)
  const [form, setForm] = useState(emptyPattern())
  const [deleteTarget, setDeleteTarget] = useState(null)
  const [expandedId, setExpandedId] = useState(null)

  const filtered = useMemo(() => {
    const list = [...(data.patterns || [])]
    if (!q.trim()) return list.sort((a, b) => a.name.localeCompare(b.name))
    const qq = q.trim().toLowerCase()
    return list
      .filter(
        (p) =>
          p.name.toLowerCase().includes(qq) ||
          (p.description || '').toLowerCase().includes(qq),
      )
      .sort((a, b) => a.name.localeCompare(b.name))
  }, [data.patterns, q])

  const usage = useMemo(() => {
    const m = {}
    for (const p of data.problems || []) {
      const key = p.pattern?.trim()
      if (!key) continue
      m[key] = (m[key] || 0) + 1
    }
    return m
  }, [data.problems])

  const masteryByName = useMemo(() => {
    const rows = computePatternMastery(data.problems || [], data.patterns || [])
    return Object.fromEntries(rows.map((row) => [row.name, row.score]))
  }, [data.problems, data.patterns])

  function openNew() {
    setEditor('new')
    setForm(emptyPattern())
  }

  function openEdit(pat) {
    setEditor(pat.id)
    setForm({
      name: pat.name,
      description: pat.description || '',
      whenToUse: pat.whenToUse || '',
      template: pat.template || '',
      exampleProblems: Array.isArray(pat.exampleProblems)
        ? pat.exampleProblems.join(', ')
        : '',
      personalNotes: pat.personalNotes || '',
    })
  }

  function savePattern() {
    const now = new Date().toISOString()
    const examples = form.exampleProblems
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean)
    if (editor === 'new') {
      updateData((d) => {
        d.patterns.push({
          id: crypto.randomUUID(),
          name: form.name.trim(),
          description: form.description,
          whenToUse: form.whenToUse,
          template: form.template,
          exampleProblems: examples,
          personalNotes: form.personalNotes,
          learnedAt: now.slice(0, 10),
          createdAt: now,
          updatedAt: now,
        })
      })
    } else if (editor) {
      updateData((d) => {
        const p = d.patterns.find((x) => x.id === editor)
        if (!p) return
        p.name = form.name.trim()
        p.description = form.description
        p.whenToUse = form.whenToUse
        p.template = form.template
        p.exampleProblems = examples
        p.personalNotes = form.personalNotes
        p.updatedAt = now
      })
    }
    setEditor(null)
  }

  function confirmDelete() {
    if (!deleteTarget) return
    const id = deleteTarget.id
    updateData((d) => {
      d.patterns = d.patterns.filter((x) => x.id !== id)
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
            Your <span className="accent-italic">patterns</span>.
          </h1>
          <p className="text-ink-600 mt-2">Reference library from your weekend sessions.</p>
        </div>
        <button type="button" onClick={openNew} className="btn-dark">
          + Add pattern
        </button>
      </header>

      <input
        value={q}
        onChange={(e) => setQ(e.target.value)}
        placeholder="Search patterns…"
        className="input-base max-w-md"
      />

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-5">
        {filtered.map((p) => (
          <PatternCard
            key={p.id}
            pattern={p}
            linkedCount={usage[p.name] ?? 0}
            masteryScore={masteryByName[p.name] ?? 0}
            expanded={expandedId === p.id}
            onToggle={(id) => setExpandedId((current) => (current === id ? null : id))}
            onEdit={() => openEdit(p)}
            onDelete={() => setDeleteTarget(p)}
          />
        ))}
      </div>

      {!filtered.length ? (
        <div className="rounded-3xl bg-white border border-ink-900/5 p-10 text-center">
          <div className="accent-italic text-ink-900 text-xl">Nothing here yet.</div>
          <p className="text-ink-500 text-sm mt-1">No patterns match your search.</p>
        </div>
      ) : null}

      {editor ? (
        <div className="fixed inset-0 z-40 flex items-center justify-center p-4">
          <button
            type="button"
            className="absolute inset-0 bg-ink-900/50 backdrop-blur-sm"
            aria-label="Close"
            onClick={() => setEditor(null)}
          />
          <div className="relative z-10 w-full max-w-lg rounded-3xl bg-white p-7 border border-ink-900/5 max-h-[90vh] overflow-y-auto">
            <h2 className="text-2xl font-bold text-ink-900">
              {editor === 'new' ? 'New pattern' : 'Edit pattern'}
            </h2>
            <div className="mt-5 space-y-4 text-sm">
              <Field label="Name">
                <input
                  className="input-base"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                />
              </Field>
              <Field label="Description">
                <textarea
                  className="input-base min-h-[72px]"
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                />
              </Field>
              <Field label="When to use">
                <textarea
                  className="input-base min-h-[64px]"
                  value={form.whenToUse}
                  onChange={(e) => setForm({ ...form, whenToUse: e.target.value })}
                />
              </Field>
              <Field label="Template">
                <textarea
                  className="input-base min-h-[64px]"
                  value={form.template}
                  onChange={(e) => setForm({ ...form, template: e.target.value })}
                />
              </Field>
              <Field label="Example problems">
                <input
                  className="input-base"
                  value={form.exampleProblems}
                  onChange={(e) => setForm({ ...form, exampleProblems: e.target.value })}
                />
              </Field>
              <Field label="Personal notes">
                <textarea
                  className="input-base min-h-[64px]"
                  value={form.personalNotes}
                  onChange={(e) => setForm({ ...form, personalNotes: e.target.value })}
                />
              </Field>
            </div>
            <div className="mt-7 flex justify-end gap-2">
              <button type="button" className="btn-light" onClick={() => setEditor(null)}>
                Cancel
              </button>
              <button type="button" className="btn-dark" onClick={savePattern}>
                Save
              </button>
            </div>
          </div>
        </div>
      ) : null}

      <ConfirmModal
        open={!!deleteTarget}
        title="Delete pattern?"
        danger
        confirmLabel="Delete"
        onCancel={() => setDeleteTarget(null)}
        onConfirm={confirmDelete}
      >
        Remove <strong>{deleteTarget?.name}</strong>?
      </ConfirmModal>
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
