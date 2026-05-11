export function PatternMasteryList({ rows }) {
  if (!rows?.length) {
    return <p className="text-sm text-ink-500 dark:text-ink-400">Add patterns and solved problems to score mastery.</p>
  }

  return (
    <ul className="space-y-3">
      {rows.map((row) => (
        <li key={row.name}>
          <div className="flex items-center justify-between gap-3 text-sm">
            <span className="font-semibold text-ink-900 dark:text-cream-50 truncate">{row.name}</span>
            <span className="text-ink-500 dark:text-ink-400 tabular-nums">{row.score}%</span>
          </div>
          <div className="mt-1.5 h-2 rounded-full bg-cream-200 dark:bg-ink-700 overflow-hidden">
            <div className="h-full rounded-full bg-sky" style={{ width: `${row.score}%` }} />
          </div>
          <div className="mt-1 text-xs text-ink-500 dark:text-ink-400">
            {row.solved} solved · {row.reviews} reviews
          </div>
        </li>
      ))}
    </ul>
  )
}
