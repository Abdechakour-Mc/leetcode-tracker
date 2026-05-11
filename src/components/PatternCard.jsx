import { MarkdownContent } from './MarkdownContent.jsx'
import { formatDisplayDate } from '../lib/date.js'

const accentBars = ['bg-sun', 'bg-coral', 'bg-mint', 'bg-sky', 'bg-plum']
const accentChips = [
  'bg-sun-soft text-ink-900',
  'bg-coral-soft text-ink-900',
  'bg-mint-soft text-ink-900',
  'bg-sky-soft text-ink-900',
  'bg-plum-soft text-ink-900',
]

function pickAccentIndex(name) {
  if (!name) return 0
  let h = 0
  for (let i = 0; i < name.length; i++) h = (h * 31 + name.charCodeAt(i)) >>> 0
  return h % accentBars.length
}

function splitBullets(text) {
  if (!text) return []
  return text
    .split(/[;•\n]+/)
    .map((part) => part.trim())
    .filter(Boolean)
}

function DetailBlock({ label, children, mono = false }) {
  if (children == null || children === '') return null
  return (
    <section className="rounded-2xl border border-ink-900/5 bg-cream-50 p-4">
      <div className="text-[11px] font-semibold uppercase tracking-widest text-ink-500">
        {label}
      </div>
      <div
        className={[
          'mt-2 text-sm leading-relaxed text-ink-800',
          mono ? 'whitespace-pre-wrap font-mono text-xs' : '',
        ].join(' ')}
      >
        {children}
      </div>
    </section>
  )
}

export function PatternCard({
  pattern,
  linkedCount = 0,
  masteryScore = 0,
  expanded = false,
  onToggle,
  onEdit,
  onDelete,
}) {
  const accentIndex = pickAccentIndex(pattern.name)
  const accentBar = accentBars[accentIndex]
  const accentChip = accentChips[accentIndex]
  const cues = splitBullets(pattern.whenToUse)
  const examples = Array.isArray(pattern.exampleProblems) ? pattern.exampleProblems : []
  const previewCues = cues.slice(0, 4)
  const previewExamples = examples.slice(0, 4)

  function handleToggle() {
    onToggle?.(pattern.id)
  }

  return (
    <article
      className={[
        'surface flex h-full flex-col overflow-hidden transition-shadow',
        expanded ? 'ring-2 ring-ink-900/10 shadow-flat' : '',
      ].join(' ')}
    >
      <div className={`h-1.5 w-full ${accentBar}`} aria-hidden="true" />

      <button
        type="button"
        onClick={handleToggle}
        aria-expanded={expanded}
        className="flex flex-1 flex-col gap-4 p-6 text-left hover:bg-cream-50/70 transition-colors"
      >
        <div className="flex items-start justify-between gap-4">
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <h3 className="text-2xl font-bold leading-tight text-ink-900">{pattern.name}</h3>
              <span className="text-sm text-ink-400" aria-hidden="true">
                {expanded ? '▴' : '▾'}
              </span>
            </div>
            <p
              className={[
                'mt-2 text-sm leading-relaxed text-ink-600',
                expanded ? '' : 'line-clamp-2',
              ].join(' ')}
            >
              {pattern.description || 'No description yet.'}
            </p>
          </div>
          <div className="flex shrink-0 flex-col items-end gap-2">
            <span className={`chip ${accentChip}`}>{linkedCount} linked</span>
            <span className="chip bg-sky-soft text-ink-900">{masteryScore}% mastery</span>
          </div>
        </div>

        {expanded ? (
          <div className="space-y-3 border-t border-ink-900/5 pt-4">
            <DetailBlock label="When to use">{pattern.whenToUse}</DetailBlock>
            {examples.length ? (
              <section>
                <div className="text-[11px] font-semibold uppercase tracking-widest text-ink-500">
                  Example problems
                </div>
                <ul className="mt-2 flex flex-wrap gap-2">
                  {examples.map((example) => (
                    <li
                      key={example}
                      className="rounded-full border border-ink-900/10 bg-white px-3 py-1.5 text-xs font-medium text-ink-800"
                    >
                      {example}
                    </li>
                  ))}
                </ul>
              </section>
            ) : null}
            <section className="rounded-2xl border border-ink-900/5 bg-cream-50 p-4 dark:bg-ink-700/40 dark:border-cream-50/10">
              <div className="text-[11px] font-semibold uppercase tracking-widest text-ink-500">
                Template
              </div>
              <div className="mt-2">
                <MarkdownContent value={pattern.template} />
              </div>
            </section>
            <section className="rounded-2xl border border-ink-900/5 bg-cream-50 p-4 dark:bg-ink-700/40 dark:border-cream-50/10">
              <div className="text-[11px] font-semibold uppercase tracking-widest text-ink-500">
                Personal notes
              </div>
              <div className="mt-2">
                <MarkdownContent value={pattern.personalNotes} />
              </div>
            </section>
            {pattern.learnedAt ? (
              <p className="text-xs text-ink-500">
                Learned on {formatDisplayDate(pattern.learnedAt)}
              </p>
            ) : null}
          </div>
        ) : (
          <>
            {previewCues.length ? (
              <section>
                <div className="text-[11px] font-semibold uppercase tracking-widest text-ink-500">
                  When to use
                </div>
                <ul className="mt-2 flex flex-wrap gap-2">
                  {previewCues.map((cue) => (
                    <li
                      key={cue}
                      className="rounded-full bg-cream-100 px-3 py-1.5 text-xs font-medium text-ink-800"
                    >
                      {cue}
                    </li>
                  ))}
                  {cues.length > previewCues.length ? (
                    <li className="rounded-full bg-cream-200 px-3 py-1.5 text-xs font-semibold text-ink-600">
                      +{cues.length - previewCues.length} more
                    </li>
                  ) : null}
                </ul>
              </section>
            ) : null}

            {previewExamples.length ? (
              <section>
                <div className="text-[11px] font-semibold uppercase tracking-widest text-ink-500">
                  Example problems
                </div>
                <ul className="mt-2 flex flex-wrap gap-2">
                  {previewExamples.map((example) => (
                    <li
                      key={example}
                      className="rounded-full border border-ink-900/10 bg-white px-3 py-1.5 text-xs font-medium text-ink-800"
                    >
                      {example}
                    </li>
                  ))}
                  {examples.length > previewExamples.length ? (
                    <li className="rounded-full bg-cream-200 px-3 py-1.5 text-xs font-semibold text-ink-600">
                      +{examples.length - previewExamples.length} more
                    </li>
                  ) : null}
                </ul>
              </section>
            ) : null}

            <p className="text-xs font-medium text-ink-500">
              Click to view full notes and template.
            </p>
          </>
        )}
      </button>

      <div className="flex items-center justify-end gap-2 border-t border-ink-900/5 bg-cream-50 px-5 py-3">
        {onEdit ? (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation()
              onEdit(pattern)
            }}
            className="btn-light px-4 py-2"
          >
            Edit
          </button>
        ) : null}
        {onDelete ? (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation()
              onDelete(pattern)
            }}
            className="btn-ghost px-4 py-2 text-coral"
          >
            Delete
          </button>
        ) : null}
      </div>
    </article>
  )
}
