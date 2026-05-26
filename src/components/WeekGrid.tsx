import { Link, useParams } from 'react-router-dom'
import { poasProgram } from '../data/poas-program'
import {
  formatDisplayDate,
  getCalendarDateForProgramDay,
} from '../lib/programDates'
import {
  getDayCompletionPercent,
  useDayLogs,
  useProgramStartDate,
} from '../hooks/useProgramProgress'

export function WeekGrid() {
  const { weekNumber: weekParam } = useParams()
  const startDate = useProgramStartDate()
  const weekNumber = Number(weekParam) || 1
  const week = poasProgram.weeks.find((w) => w.weekNumber === weekNumber)

  if (!week || !startDate) {
    return (
      <div className="text-stone-400">
        {!startDate ? 'Set a program start date on the Today tab first.' : 'Week not found.'}
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-2xl font-bold text-stone-50">Week {weekNumber}</h1>
        <p className="mt-1 text-stone-400">{poasProgram.name}</p>
      </header>

      <div className="flex gap-2 overflow-x-auto pb-1">
        {poasProgram.weeks.map((w) => (
          <Link
            key={w.weekNumber}
            to={`/week/${w.weekNumber}`}
            className={`shrink-0 rounded-lg px-3 py-2 text-sm font-medium ${
              w.weekNumber === weekNumber
                ? 'bg-emerald-700 text-white'
                : 'bg-stone-800 text-stone-300 hover:bg-stone-700'
            }`}
          >
            W{w.weekNumber}
          </Link>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        {week.days.map((day) => (
          <DayCard
            key={day.dayNumber}
            weekNumber={weekNumber}
            dayNumber={day.dayNumber}
            label={day.label}
            isRest={day.sessions.every((s) => s.type === 'rest')}
            sessionCount={day.sessions.filter((s) => s.type !== 'rest').length}
            calendarDate={getCalendarDateForProgramDay(startDate, weekNumber, day.dayNumber)}
          />
        ))}
      </div>
    </div>
  )
}

function DayCard({
  weekNumber,
  dayNumber,
  label,
  isRest,
  sessionCount,
  calendarDate,
}: {
  weekNumber: number
  dayNumber: number
  label: string
  isRest: boolean
  sessionCount: number
  calendarDate: string
}) {
  const logs = useDayLogs(weekNumber, dayNumber, calendarDate)
  const week = poasProgram.weeks.find((w) => w.weekNumber === weekNumber)
  const day = week?.days.find((d) => d.dayNumber === dayNumber)
  const percent = day ? getDayCompletionPercent(day, logs) : 0

  return (
    <Link
      to={`/day/${weekNumber}/${dayNumber}?date=${calendarDate}`}
      className="rounded-xl border border-stone-700 bg-stone-900/60 p-4 hover:bg-stone-800/60"
    >
      <div className="flex items-start justify-between">
        <div>
          <p className="font-semibold text-stone-100">{label}</p>
          <p className="text-sm text-stone-400">{formatDisplayDate(calendarDate)}</p>
        </div>
        {isRest ? (
          <span className="rounded-full bg-stone-800 px-2 py-1 text-xs text-stone-400">REST</span>
        ) : (
          <span
            className={`rounded-full px-2 py-1 text-xs font-medium ${
              percent === 100
                ? 'bg-emerald-900/50 text-emerald-300'
                : 'bg-stone-800 text-stone-400'
            }`}
          >
            {percent}%
          </span>
        )}
      </div>
      {!isRest && (
        <p className="mt-2 text-sm text-stone-500">
          {sessionCount} session{sessionCount !== 1 ? 's' : ''}
        </p>
      )}
    </Link>
  )
}
