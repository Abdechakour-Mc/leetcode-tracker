import { NavLink } from 'react-router-dom'

const items = [
  { to: '/', label: 'Dashboard', emoji: '◐' },
  { to: '/problems', label: 'Problems', emoji: '◇' },
  { to: '/day-a', label: 'Day A', emoji: '✦' },
  { to: '/day-b', label: 'Day B', emoji: '↻' },
  { to: '/weekend', label: 'Weekend', emoji: '☀' },
  { to: '/patterns', label: 'Patterns', emoji: '✧' },
  { to: '/settings', label: 'Settings', emoji: '⚙' },
]

function NavLinkItem({ to, label, emoji, end }) {
  return (
    <NavLink
      to={to}
      end={end}
      className={({ isActive }) =>
        [
          'group flex items-center gap-3 rounded-full px-4 py-2.5 text-sm font-semibold transition-colors',
          isActive
            ? 'bg-ink-900 text-cream-50'
            : 'text-ink-700 hover:bg-ink-900/5',
        ].join(' ')
      }
    >
      {({ isActive }) => (
        <>
          <span
            className={[
              'inline-flex h-6 w-6 items-center justify-center rounded-full text-[13px]',
              isActive
                ? 'bg-sun text-ink-900'
                : 'bg-cream-200 text-ink-700 group-hover:bg-cream-300',
            ].join(' ')}
          >
            {emoji}
          </span>
          {label}
        </>
      )}
    </NavLink>
  )
}

export function Navbar() {
  return (
    <nav className="px-4 space-y-1">
      {items.map((it) => (
        <NavLinkItem key={it.to} to={it.to} label={it.label} emoji={it.emoji} end={it.to === '/'} />
      ))}
    </nav>
  )
}
