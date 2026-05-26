import { Link } from 'react-router-dom'
import { setProgramStartDate } from '../db'
import {
  formatDisplayDate,
  getSessionTypeLabel,
} from '../lib/programDates'
import {
  isSessionComplete,
  useDashboardStats,
  useProgramStartDate,
} from '../hooks/useProgramProgress'
import { AbbreviationText } from './AbbreviationText'
import { InstallPrompt } from './InstallPrompt'

export function Dashboard() {
  const startDate = useProgramStartDate()
  const {
    today,
    todayDay,
    todayLogs,
    completedToday,
    totalToday,
    weekStats,
    streak,
    totalCompleted,
    totalProgramSessions,
  } = useDashboardStats(startDate)

  const handleStartDateChange = async (value: string) => {
    if (value) await setProgramStartDate(value)
  }

  if (!startDate) {
    return (
      <div className="space-y-6">
        <header>
          <h1 className="text-2xl font-bold text-stone-50">POAS Prep</h1>
          <p className="mt-1 text-stone-400">8-week preparation plan</p>
        </header>
        <section className="rounded-xl border border-stone-700 bg-stone-900/60 p-6">
          <h2 className="text-lg font-semibold text-stone-100">Set program start date</h2>
          <p className="mt-2 text-sm text-stone-400">
            Choose when you begin Week 1 Day 1. The app maps calendar dates to program days automatically.
          </p>
          <input
            type="date"
            onChange={(e) => handleStartDateChange(e.target.value)}
            className="mt-4 w-full rounded-lg border border-stone-600 bg-stone-800 px-3 py-2 text-stone-100"
          />
        </section>
      </div>
    )
  }

  const firstIncomplete = todayDay?.sessions.find(
    (s) => s.type !== 'rest' && !isSessionComplete(s.id, todayLogs),
  )

  return (
    <div className="space-y-6">
      <header className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-stone-50">Today</h1>
          {today && (
            <p className="mt-1 text-stone-400">
              Week {today.weekNumber}, {todayDay?.label ?? `Day ${today.dayNumber}`} ·{' '}
              {formatDisplayDate(today.calendarDate)}
            </p>
          )}
        </div>
        <input
          type="date"
          value={startDate}
          onChange={(e) => handleStartDateChange(e.target.value)}
          className="rounded-lg border border-stone-600 bg-stone-800 px-2 py-1 text-sm text-stone-100"
          title="Program start date"
        />
      </header>

      {today?.isBeforeStart && (
        <div className="rounded-lg border border-amber-700/50 bg-amber-950/30 px-4 py-3 text-sm text-amber-200">
          Program starts {formatDisplayDate(startDate)}. Preview Week 1 below.
        </div>
      )}

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <StatCard label="Today" value={`${completedToday}/${totalToday}`} />
        <StatCard label="Week %" value={`${weekStats?.percent ?? 0}%`} />
        <StatCard label="Streak" value={`${streak}d`} />
        <StatCard
          label="Overall"
          value={`${totalCompleted}/${totalProgramSessions}`}
        />
      </div>

      <InstallPrompt />

      {firstIncomplete && today && (
        <Link
          to={`/session/${today.weekNumber}/${today.dayNumber}/${firstIncomplete.id}?date=${today.calendarDate}`}
          className="block rounded-xl bg-emerald-700 px-4 py-4 text-center font-semibold text-white hover:bg-emerald-600"
        >
          Start {firstIncomplete.title}
        </Link>
      )}

      <section>
        <h2 className="mb-3 text-lg font-semibold text-stone-100">Today&apos;s sessions</h2>
        {!todayDay || todayDay.sessions.every((s) => s.type === 'rest') ? (
          <div className="rounded-xl border border-stone-700 bg-stone-900/60 p-6 text-center text-stone-400">
            Rest day — recover and prepare for tomorrow.
          </div>
        ) : (
          <ul className="space-y-2">
            {todayDay.sessions
              .filter((s) => s.type !== 'rest')
              .map((session) => {
                const done = isSessionComplete(session.id, todayLogs)
                return (
                  <li key={session.id}>
                    <Link
                      to={`/session/${today!.weekNumber}/${today!.dayNumber}/${session.id}?date=${today!.calendarDate}`}
                      className={`flex items-center justify-between rounded-xl border px-4 py-3 ${
                        done
                          ? 'border-emerald-800/50 bg-emerald-950/20'
                          : 'border-stone-700 bg-stone-900/60 hover:bg-stone-800/60'
                      }`}
                    >
                      <div>
                        <p className="font-medium text-stone-100">
                          <AbbreviationText text={session.title} />
                        </p>
                        <p className="text-sm text-stone-400">
                          {getSessionTypeLabel(session.type)}
                        </p>
                      </div>
                      <span
                        className={`text-sm font-medium ${done ? 'text-emerald-400' : 'text-stone-500'}`}
                      >
                        {done ? 'Done' : 'Start'}
                      </span>
                    </Link>
                  </li>
                )
              })}
          </ul>
        )}
      </section>
    </div>
  )
}

function StatCard({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl border border-stone-700 bg-stone-900/60 px-3 py-3 text-center">
      <p className="text-xs uppercase tracking-wide text-stone-500">{label}</p>
      <p className="mt-1 text-xl font-bold text-stone-100">{value}</p>
    </div>
  )
}
