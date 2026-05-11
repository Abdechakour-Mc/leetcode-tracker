const tones = {
  default: 'bg-white',
  sun: 'bg-sun-soft',
  coral: 'bg-coral-soft',
  mint: 'bg-mint-soft',
  sky: 'bg-sky-soft',
  plum: 'bg-plum-soft',
  cream: 'bg-cream-200',
  ink: 'bg-ink-900 text-cream-50',
}

export function StatCard({ label, value, hint, tone = 'default' }) {
  const dark = tone === 'ink'
  return (
    <div
      className={[
        'rounded-3xl border border-ink-900/5 p-5 flex flex-col gap-2 min-h-[120px]',
        tones[tone] || tones.default,
      ].join(' ')}
    >
      <div
        className={[
          'text-[11px] font-semibold uppercase tracking-[0.12em]',
          dark ? 'text-cream-200/80' : 'text-ink-500',
        ].join(' ')}
      >
        {label}
      </div>
      <div
        className={[
          'text-3xl sm:text-4xl font-bold tabular-nums leading-none',
          dark ? 'text-cream-50' : 'text-ink-900',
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
