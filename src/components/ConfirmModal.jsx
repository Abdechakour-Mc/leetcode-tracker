export function ConfirmModal({
  open,
  title,
  children,
  confirmLabel = 'Confirm',
  danger,
  onConfirm,
  onCancel,
}) {
  if (!open) return null
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <button
        type="button"
        className="absolute inset-0 bg-ink-900/50 backdrop-blur-sm"
        aria-label="Close"
        onClick={onCancel}
      />
      <div className="relative z-10 w-full max-w-md rounded-3xl bg-white p-7 border border-ink-900/5">
        <h2 className="text-2xl font-bold text-ink-900">{title}</h2>
        <div className="mt-3 text-sm text-ink-600 leading-relaxed">{children}</div>
        <div className="mt-7 flex justify-end gap-2">
          <button type="button" onClick={onCancel} className="btn-light">
            Cancel
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className={danger ? 'btn-coral' : 'btn-dark'}
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  )
}
