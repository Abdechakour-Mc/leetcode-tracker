export function StreakChart({ series }) {
  if (!series?.length) {
    return <p className="text-sm text-ink-500 dark:text-ink-400">No practice sessions yet.</p>
  }

  return (
    <div className="space-y-3">
      <div className="flex items-end gap-1.5 h-28">
        {series.map((point) => (
          <div key={point.date} className="flex-1 flex flex-col items-center gap-2 min-w-0">
            <div
              className={[
                'w-full rounded-t-lg transition-colors',
                point.active ? 'bg-sun' : 'bg-cream-200 dark:bg-ink-700',
              ].join(' ')}
              style={{ height: point.active ? '100%' : '18%' }}
              title={`${point.label}: ${point.active ? 'practiced' : 'no session'}`}
            />
          </div>
        ))}
      </div>
      <div className="flex justify-between text-[11px] font-semibold uppercase tracking-widest text-ink-500 dark:text-ink-400">
        <span>{series[0]?.label}</span>
        <span>{series[series.length - 1]?.label}</span>
      </div>
    </div>
  )
}
