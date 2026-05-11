const diffColors = {
  Easy: 'bg-mint-soft text-ink-900',
  Medium: 'bg-sun-soft text-ink-900',
  Hard: 'bg-coral-soft text-ink-900',
}

const statusColors = {
  Solved: 'bg-mint-soft text-ink-900',
  Retry: 'bg-coral-soft text-ink-900',
  Studying: 'bg-sky-soft text-ink-900',
  Archived: 'bg-cream-200 text-ink-600',
}

export function DifficultyBadge({ value }) {
  const cls = diffColors[value] || 'bg-cream-200 text-ink-700'
  return <span className={`chip ${cls}`}>{value}</span>
}

export function StatusBadge({ value }) {
  const cls = statusColors[value] || 'bg-cream-200 text-ink-700'
  return <span className={`chip ${cls}`}>{value}</span>
}
