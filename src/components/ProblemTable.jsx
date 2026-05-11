import { DifficultyBadge, StatusBadge } from './Badges.jsx'
import { formatDisplayDate } from '../lib/date.js'

export function ProblemTable({
  rows,
  onEdit,
  onDelete,
  onMarkReviewed,
  onArchive,
}) {
  return (
    <div className="overflow-hidden rounded-3xl border border-ink-900/5 bg-white">
      <div className="overflow-x-auto">
        <table className="min-w-full text-sm">
          <thead className="bg-cream-100 text-left text-[11px] font-bold uppercase tracking-widest text-ink-500">
            <tr>
              <th className="px-5 py-3.5">Title</th>
              <th className="px-3 py-3.5">Difficulty</th>
              <th className="px-3 py-3.5">Pattern</th>
              <th className="px-3 py-3.5">Status</th>
              <th className="px-3 py-3.5">First solved</th>
              <th className="px-3 py-3.5">Reviews</th>
              <th className="px-3 py-3.5">Last reviewed</th>
              <th className="px-3 py-3.5">Notes</th>
              <th className="px-5 py-3.5 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-ink-900/5">
            {rows.map((p) => (
              <tr key={p.id} className="hover:bg-cream-50">
                <td className="px-5 py-3.5 font-semibold text-ink-900 max-w-[220px] truncate">
                  {p.title}
                </td>
                <td className="px-3 py-3.5">
                  <DifficultyBadge value={p.difficulty} />
                </td>
                <td className="px-3 py-3.5 text-ink-700 max-w-[160px] truncate">
                  {p.pattern || <span className="text-ink-400">—</span>}
                </td>
                <td className="px-3 py-3.5">
                  <StatusBadge value={p.status} />
                </td>
                <td className="px-3 py-3.5 text-ink-600 whitespace-nowrap">
                  {formatDisplayDate(p.firstSolvedAt)}
                </td>
                <td className="px-3 py-3.5 tabular-nums text-ink-900 font-semibold">
                  {p.reviewCount ?? 0}
                </td>
                <td className="px-3 py-3.5 text-ink-600 whitespace-nowrap">
                  {formatDisplayDate(p.lastReviewedAt) || (
                    <span className="text-ink-400">—</span>
                  )}
                </td>
                <td
                  className="px-3 py-3.5 text-ink-500 max-w-[200px] truncate"
                  title={p.notes}
                >
                  {p.notes || <span className="text-ink-400">—</span>}
                </td>
                <td className="px-5 py-3.5 text-right whitespace-nowrap">
                  <div className="inline-flex items-center gap-1">
                    <button
                      type="button"
                      className="rounded-full px-3 py-1.5 text-xs font-semibold text-ink-900 hover:bg-cream-100"
                      onClick={() => onEdit?.(p)}
                    >
                      Edit
                    </button>
                    {p.url ? (
                      <a
                        href={p.url}
                        target="_blank"
                        rel="noreferrer"
                        className="rounded-full px-3 py-1.5 text-xs font-semibold text-ink-700 hover:bg-cream-100"
                      >
                        Open
                      </a>
                    ) : null}
                    {onMarkReviewed ? (
                      <button
                        type="button"
                        className="rounded-full px-3 py-1.5 text-xs font-semibold text-mint hover:bg-mint-soft"
                        onClick={() => onMarkReviewed(p)}
                      >
                        Reviewed
                      </button>
                    ) : null}
                    {onArchive ? (
                      <button
                        type="button"
                        className="rounded-full px-3 py-1.5 text-xs font-semibold text-ink-600 hover:bg-cream-100"
                        onClick={() => onArchive(p)}
                      >
                        Archive
                      </button>
                    ) : null}
                    {onDelete ? (
                      <button
                        type="button"
                        className="rounded-full px-3 py-1.5 text-xs font-semibold text-coral hover:bg-coral-soft"
                        onClick={() => onDelete(p)}
                      >
                        Delete
                      </button>
                    ) : null}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {!rows.length ? (
        <div className="p-10 text-center text-ink-500 text-sm">
          <div className="accent-italic text-ink-900 text-lg">Nothing here yet.</div>
          <p className="mt-1">No problems match your filters.</p>
        </div>
      ) : null}
    </div>
  )
}
