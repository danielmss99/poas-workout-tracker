import { NavLink, Outlet } from 'react-router-dom'
import { useTodayPosition, useProgramStartDate } from '../hooks/useProgramProgress'

const navItems = [
  { to: '/', label: 'Today', end: true },
  { to: '/week/1', label: 'Week' },
  { to: '/standards', label: 'Standards' },
  { to: '/history', label: 'History' },
]

export function Layout() {
  const startDate = useProgramStartDate()
  const today = useTodayPosition(startDate)
  const weekLink = today ? `/week/${today.weekNumber}` : '/week/1'

  return (
    <div className="mx-auto flex min-h-svh max-w-lg flex-col bg-stone-950 text-stone-100">
      <main className="flex-1 px-4 py-6 pb-24">
        <Outlet />
      </main>

      <nav className="fixed inset-x-0 bottom-0 border-t border-stone-800 bg-stone-950/95 backdrop-blur">
        <div className="mx-auto flex max-w-lg">
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to === '/week/1' ? weekLink : item.to}
              end={item.end}
              className={({ isActive }) =>
                `flex flex-1 flex-col items-center gap-1 py-3 text-xs font-medium ${
                  isActive ? 'text-emerald-400' : 'text-stone-500 hover:text-stone-300'
                }`
              }
            >
              {item.label}
            </NavLink>
          ))}
        </div>
      </nav>
    </div>
  )
}
