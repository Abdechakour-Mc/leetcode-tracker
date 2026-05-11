const COLORS = {
  Easy: 'bg-mint',
  Medium: 'bg-sun',
  Hard: 'bg-coral',
}

export function DifficultyChart({ counts, total }) {
  const entries = ['Easy', 'Medium', 'Hard'].map((label) => ({
    label,
    value: counts?.[label] ?? 0,
  }))

  if (!total) {
    return <p className="text-sm text-ink-500 dark:text-ink-400">No problems logged yet.</p>
  }

  return (
    <div className="space-y-4">
      <div className="flex h-4 overflow-hidden rounded-full bg-cream-200 dark:bg-ink-700">
        {entries.map((entry) => {
          const width = total ? (entry.value / total) * 100 : 0
          if (!width) return null
          return (
            <div
              key={entry.label}
              className={COLORS[entry.label]}
              style={{ width: `${width}%` }}
              title={`${entry.label}: ${entry.value}`}
            />
          )
        })}
      </div>
      <div className="grid grid-cols-3 gap-3">
        {entries.map((entry) => (
          <div key={entry.label} className="rounded-2xl bg-cream-50 px-3 py-2 dark:bg-ink-700/60">
            <div className="text-[11px] font-semibold uppercase tracking-widest text-ink-500 dark:text-ink-400">
              {entry.label}
            </div>
            <div className="mt-1 text-xl font-bold text-ink-900 dark:text-cream-50 tabular-nums">
              {entry.value}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
