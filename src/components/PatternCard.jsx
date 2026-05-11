const tones = ['bg-sun-soft', 'bg-coral-soft', 'bg-mint-soft', 'bg-sky-soft', 'bg-plum-soft']

function pickTone(name) {
  if (!name) return tones[0]
  let h = 0
  for (let i = 0; i < name.length; i++) h = (h * 31 + name.charCodeAt(i)) >>> 0
  return tones[h % tones.length]
}

export function PatternCard({ pattern, onEdit, onDelete }) {
  const tone = pickTone(pattern.name)
  return (
    <div
      className={`rounded-3xl ${tone} border border-ink-900/5 p-5 flex flex-col gap-3 min-h-[160px]`}
    >
      <div className="flex items-start justify-between gap-2">
        <h3 className="text-lg font-bold text-ink-900 leading-tight">{pattern.name}</h3>
        <div className="flex gap-1 shrink-0">
          {onEdit ? (
            <button
              type="button"
              onClick={() => onEdit(pattern)}
              className="rounded-full px-3 py-1 text-xs font-semibold text-ink-900 hover:bg-white/60"
            >
              Edit
            </button>
          ) : null}
          {onDelete ? (
            <button
              type="button"
              onClick={() => onDelete(pattern)}
              className="rounded-full px-3 py-1 text-xs font-semibold text-coral hover:bg-white/60"
            >
              Delete
            </button>
          ) : null}
        </div>
      </div>
      {pattern.description ? (
        <p className="text-sm text-ink-700 leading-relaxed">{pattern.description}</p>
      ) : null}
      {pattern.whenToUse ? (
        <div className="text-xs text-ink-700 mt-auto">
          <span className="font-semibold uppercase tracking-widest text-[10px] text-ink-600">
            When
          </span>
          <p className="mt-1 text-ink-800">{pattern.whenToUse}</p>
        </div>
      ) : null}
    </div>
  )
}
