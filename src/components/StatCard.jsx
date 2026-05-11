const tones = {
  default: 'bg-white dark:bg-ink-800',
  sun: 'bg-sun-soft dark:bg-ink-800',
  coral: 'bg-coral-soft dark:bg-ink-800',
  mint: 'bg-mint-soft dark:bg-ink-800',
  sky: 'bg-sky-soft dark:bg-ink-800',
  plum: 'bg-plum-soft dark:bg-ink-800',
  cream: 'bg-cream-200 dark:bg-ink-800',
  ink: 'bg-ink-900 text-cream-50',
}

export function StatCard({ label, value, hint, tone = 'default' }) {
  const dark = tone === 'ink'
  return (
    <div
      className={[
        'rounded-3xl border border-ink-900/5 dark:border-cream-50/10 p-5 flex flex-col gap-2 min-h-[120px]',
        tones[tone] || tones.default,
      ].join(' ')}
    >
      <div
        className={[
          'text-[11px] font-semibold uppercase tracking-[0.12em]',
          dark ? 'text-cream-200/80' : 'text-ink-500 dark:text-ink-400',
        ].join(' ')}
      >
        {label}
      </div>
      <div
        className={[
          'text-3xl sm:text-4xl font-bold tabular-nums leading-none',
          dark ? 'text-cream-50' : 'text-ink-900 dark:text-cream-50',
        ].join(' ')}
      >
        {value}
      </div>
      {hint ? (
        <div className={dark ? 'text-xs text-cream-200/80' : 'text-xs text-ink-500'}>
          {hint}
        </div>
      ) : null}
    </div>
  )
}
