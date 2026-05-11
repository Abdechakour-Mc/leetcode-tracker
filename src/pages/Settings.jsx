import { useRef, useState } from 'react'
import { useAppData } from '../hooks/useAppData.jsx'
import { ConfirmModal } from '../components/ConfirmModal.jsx'
import { downloadJson, readJsonFile } from '../lib/exportImport.js'
import { formatDisplayDate } from '../lib/date.js'
import { SCHEDULE_OPTIONS, WEEKDAY_LABELS } from '../lib/schedule.js'
import { validateAppData } from '../lib/validators.js'

export function Settings() {
  const {
    accessToken,
    userEmail,
    fileId,
    syncMessage,
    syncStatus,
    lastDriveUpdatedAt,
    bootstrapped,
    clientId,
    data,
    updateData,
    signIn,
    signOut,
    saveNow,
    reloadFromDrive,
    replaceDataValidated,
    resetLocal,
    deleteRemoteFile,
  } = useAppData()

  const [importError, setImportError] = useState('')
  const [importPreview, setImportPreview] = useState(null)
  const [pendingImport, setPendingImport] = useState(null)
  const [deleteOpen, setDeleteOpen] = useState(false)
  const fileRef = useRef(null)

  function exportData() {
    const stamp = new Date().toISOString().slice(0, 10)
    downloadJson(`leetcode-tracker-backup-${stamp}.json`, data)
  }

  async function onPickImportFile(e) {
    setImportError('')
    setImportPreview(null)
    setPendingImport(null)
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return
    try {
      const json = await readJsonFile(file)
      const v = validateAppData(json)
      if (!v.ok) {
        setImportError(v.errors.join('; '))
        return
      }
      setPendingImport(json)
      setImportPreview({
        problems: json.problems?.length ?? 0,
        patterns: json.patterns?.length ?? 0,
        sessions: json.sessions?.length ?? 0,
        lastUpdated: json.lastUpdatedAt,
      })
    } catch (err) {
      setImportError(err.message || 'Could not read file')
    }
  }

  function confirmImport() {
    if (!pendingImport) return
    const res = replaceDataValidated(pendingImport)
    if (!res.ok) {
      setImportError(res.errors.join('; '))
      return
    }
    setPendingImport(null)
    setImportPreview(null)
  }

  async function onDeleteDrive() {
    const r = await deleteRemoteFile()
    if (!r.ok) setImportError(r.error || 'Delete failed')
    setDeleteOpen(false)
  }

  return (
    <div className="space-y-8 max-w-2xl">
      <header>
        <div className="text-[11px] font-semibold uppercase tracking-widest text-ink-500">
          Configuration
        </div>
        <h1 className="mt-1 text-4xl font-bold text-ink-900">
          <span className="accent-italic">Settings</span>.
        </h1>
        <p className="text-ink-600 mt-2">Account, sync, and backups.</p>
      </header>

      <Section title="Google account" tone="sky">
        <p className="text-ink-700">
          Signed in as:{' '}
          <strong className="text-ink-900">
            {userEmail || (accessToken ? '(unknown)' : '—')}
          </strong>
        </p>
        {!clientId ? (
          <p className="text-ink-900 bg-sun-soft rounded-2xl px-4 py-3 text-sm">
            Set <code className="bg-white/60 px-1.5 py-0.5 rounded">VITE_GOOGLE_CLIENT_ID</code>{' '}
            in <code className="bg-white/60 px-1.5 py-0.5 rounded">.env</code> for sign-in.
          </p>
        ) : null}
        <div className="flex flex-wrap gap-2 pt-1">
          {!accessToken ? (
            <button type="button" onClick={() => signIn()} className="btn-dark">
              Sign in with Google
            </button>
          ) : (
            <button type="button" onClick={() => signOut()} className="btn-light">
              Sign out
            </button>
          )}
        </div>
      </Section>

      <Section title="Sync" tone="mint">
        <KV label="Status" value={`${syncStatus}${syncMessage ? ` — ${syncMessage}` : ''}`} />
        <KV
          label="Drive file ID"
          value={fileId ? <code className="text-xs bg-white/60 px-1.5 py-0.5 rounded">{fileId}</code> : '—'}
        />
        <KV
          label="Last updated in data"
          value={lastDriveUpdatedAt ? formatDisplayDate(lastDriveUpdatedAt) : '—'}
        />
        <KV label="Bootstrapped from Drive" value={bootstrapped ? 'yes' : 'no'} />
        <div className="flex flex-wrap gap-2 pt-2">
          <button
            type="button"
            disabled={!accessToken}
            onClick={() => saveNow()}
            className="btn-dark"
          >
            Manual save
          </button>
          <button
            type="button"
            disabled={!accessToken}
            onClick={() => reloadFromDrive()}
            className="btn-light"
          >
            Reload from Drive
          </button>
        </div>
      </Section>

      <Section title="Preferences" tone="cream">
        <label className="flex items-center gap-3 rounded-2xl bg-white px-4 py-3 text-sm text-ink-900 cursor-pointer border border-ink-900/5">
          <input
            type="checkbox"
            checked={!!data.settings?.autoSave}
            onChange={(e) =>
              updateData((d) => {
                d.settings.autoSave = e.target.checked
              })
            }
            className="h-4 w-4 accent-ink-900"
          />
          <span className="font-semibold">Auto-save</span>
          <span className="text-ink-500">(debounced, when signed in)</span>
        </label>
        <Field label="Timezone (for “today”)">
          <input
            className="input-base max-w-md"
            value={data.settings?.timezone || ''}
            onChange={(e) =>
              updateData((d) => {
                d.settings.timezone = e.target.value
              })
            }
            placeholder="America/Montreal"
          />
        </Field>
        <Field label="Day B pick count">
          <input
            type="number"
            min={1}
            max={5}
            className="input-base w-28"
            value={data.settings?.dayBPickCount ?? 2}
            onChange={(e) =>
              updateData((d) => {
                const n = parseInt(e.target.value, 10)
                d.settings.dayBPickCount = Number.isFinite(n) ? Math.min(5, Math.max(1, n)) : 2
              })
            }
          />
        </Field>
        <Field label="Theme">
          <select
            className="input-base max-w-md"
            value={data.settings?.theme || 'system'}
            onChange={(e) =>
              updateData((d) => {
                d.settings.theme = e.target.value
              })
            }
          >
            <option value="system">System</option>
            <option value="light">Light</option>
            <option value="dark">Dark</option>
          </select>
        </Field>
        <div className="space-y-2">
          <div className="text-[11px] font-semibold uppercase tracking-widest text-ink-500">
            Weekly schedule
          </div>
          {(data.settings?.weeklyPlan || []).map((value, index) => (
            <label key={WEEKDAY_LABELS[index]} className="flex items-center justify-between gap-3">
              <span className="text-sm font-medium text-ink-800 dark:text-cream-100">
                {WEEKDAY_LABELS[index]}
              </span>
              <select
                className="input-base max-w-xs"
                value={value}
                onChange={(e) =>
                  updateData((d) => {
                    d.settings.weeklyPlan[index] = e.target.value
                  })
                }
              >
                {SCHEDULE_OPTIONS.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </label>
          ))}
        </div>
      </Section>

      <Section title="Export / import" tone="plum">
        <div className="flex flex-wrap gap-2">
          <button type="button" onClick={exportData} className="btn-light">
            Export JSON
          </button>
          <input
            ref={fileRef}
            type="file"
            accept="application/json,.json"
            className="hidden"
            onChange={onPickImportFile}
          />
          <button
            type="button"
            onClick={() => fileRef.current?.click()}
            className="btn-light"
          >
            Import JSON…
          </button>
        </div>
        {importError ? (
          <p className="rounded-2xl bg-coral-soft px-4 py-3 text-sm text-ink-900">
            {importError}
          </p>
        ) : null}
        {importPreview ? (
          <div className="rounded-2xl bg-white border border-ink-900/5 p-4 text-ink-700 space-y-1">
            <KV label="Problems" value={importPreview.problems} />
            <KV label="Patterns" value={importPreview.patterns} />
            <KV label="Sessions" value={importPreview.sessions} />
            <KV label="Last updated" value={importPreview.lastUpdated || '—'} />
            <button type="button" onClick={confirmImport} className="btn-dark mt-3">
              Replace current data and sync
            </button>
          </div>
        ) : null}
      </Section>

      <section className="rounded-3xl bg-coral-soft p-6 sm:p-7 border border-ink-900/5 space-y-4">
        <h2 className="text-lg font-bold text-ink-900">
          <span className="accent-italic">Danger</span> zone.
        </h2>
        <p className="text-sm text-ink-700">Irreversible operations. Triple-check first.</p>
        <div className="flex flex-wrap gap-2">
          <button type="button" onClick={() => resetLocal()} className="btn-light">
            Reset local app state
          </button>
          <button
            type="button"
            disabled={!accessToken || !fileId}
            onClick={() => setDeleteOpen(true)}
            className="btn-coral"
          >
            Delete Drive save file
          </button>
        </div>
      </section>

      <ConfirmModal
        open={deleteOpen}
        title="Delete cloud save?"
        danger
        confirmLabel="Delete from Drive"
        onCancel={() => setDeleteOpen(false)}
        onConfirm={onDeleteDrive}
      >
        This removes <code>leetcode-tracker-data.json</code> from your app data folder. Local
        cache is reset. You can sign in again to start fresh.
      </ConfirmModal>
    </div>
  )
}

const sectionTones = {
  sky: 'bg-sky-soft',
  mint: 'bg-mint-soft',
  cream: 'bg-cream-200',
  plum: 'bg-plum-soft',
  sun: 'bg-sun-soft',
  coral: 'bg-coral-soft',
}

function Section({ title, tone, children }) {
  const bg = sectionTones[tone] || 'bg-white'
  return (
    <section className={`rounded-3xl ${bg} p-6 sm:p-7 border border-ink-900/5 space-y-3 text-sm`}>
      <h2 className="text-lg font-bold text-ink-900">{title}</h2>
      {children}
    </section>
  )
}

function KV({ label, value }) {
  return (
    <div className="flex flex-wrap items-baseline justify-between gap-2 py-0.5">
      <span className="text-[11px] font-semibold uppercase tracking-widest text-ink-500">
        {label}
      </span>
      <span className="text-ink-900 text-sm">{value}</span>
    </div>
  )
}

function Field({ label, children }) {
  return (
    <label className="block">
      <span className="text-[11px] font-semibold uppercase tracking-widest text-ink-500">
        {label}
      </span>
      <div className="mt-1.5">{children}</div>
    </label>
  )
}
