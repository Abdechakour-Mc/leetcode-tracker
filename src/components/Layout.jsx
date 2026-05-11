import { Outlet } from 'react-router-dom'
import { useAppData } from '../hooks/useAppData.jsx'
import { Navbar } from './Navbar.jsx'

function syncBadge(status) {
  switch (status) {
    case 'saving':
      return { cls: 'bg-sun-soft text-ink-900', dot: 'bg-sun' }
    case 'saved':
      return { cls: 'bg-mint-soft text-ink-900', dot: 'bg-mint' }
    case 'error':
      return { cls: 'bg-coral-soft text-ink-900', dot: 'bg-coral' }
    case 'offline':
      return { cls: 'bg-cream-200 text-ink-700', dot: 'bg-ink-400' }
    case 'auth':
      return { cls: 'bg-sky-soft text-ink-900', dot: 'bg-sky' }
    default:
      return { cls: 'bg-cream-200 text-ink-700', dot: 'bg-ink-400' }
  }
}

export function Layout() {
  const { accessToken, syncStatus, syncMessage, signIn, clientId } = useAppData()
  const badge = syncBadge(syncStatus)
  const appName = import.meta.env.VITE_APP_NAME || 'LeetCode Tracker'

  return (
    <div className="min-h-screen flex flex-col md:flex-row">
      <aside className="md:w-72 shrink-0 md:sticky md:top-0 md:h-screen md:border-r border-ink-900/5 dark:border-cream-50/10 bg-cream-50/80 dark:bg-ink-800/90 backdrop-blur-sm flex flex-col">
        <div className="p-6">
          <div className="flex items-center gap-2">
            <div className="h-9 w-9 rounded-2xl bg-ink-900 text-cream-50 grid place-items-center font-bold text-sm">
              LC
            </div>
            <div>
              <div className="font-bold text-ink-900 dark:text-cream-50 leading-tight">{appName}</div>
              <div className="text-[11px] uppercase tracking-widest text-ink-500 dark:text-ink-400">
                practice · review
              </div>
            </div>
          </div>

          <div
            className={`mt-5 inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-xs font-semibold ${badge.cls}`}
            title={syncMessage}
          >
            <span className={`h-2 w-2 rounded-full ${badge.dot}`} />
            {syncMessage || (accessToken ? 'Ready' : 'Not signed in')}
          </div>
        </div>

        <Navbar />

        <div className="mt-auto p-6">
          {!accessToken ? (
            <button
              type="button"
              onClick={() => signIn()}
              disabled={!clientId}
              className="btn-dark w-full"
            >
              Sign in with Google
            </button>
          ) : (
            <div className="rounded-2xl bg-white border border-ink-900/5 p-4 text-xs text-ink-600">
              <span className="accent-italic text-ink-900 text-sm">
                You&apos;re in.
              </span>{' '}
              Changes save to your Drive automatically.
            </div>
          )}
        </div>
      </aside>

      <main className="flex-1 min-w-0">
        <div className="max-w-6xl mx-auto w-full px-5 sm:px-8 py-8 md:py-12">
          <Outlet />
        </div>
      </main>
    </div>
  )
}
