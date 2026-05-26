import { Link, useParams, useSearchParams } from 'react-router-dom'
import { getDay } from '../data/poas-program'
import {
  formatDisplayDate,
  getCalendarDateForProgramDay,
  getSessionTypeLabel,
} from '../lib/programDates'
import {
  isSessionComplete,
  useDayLogs,
  useProgramStartDate,
} from '../hooks/useProgramProgress'
import { AbbreviationText } from './AbbreviationText'

export function DayDetail() {
  const { weekNumber: weekParam, dayNumber: dayParam } = useParams()
  const [searchParams] = useSearchParams()
  const startDate = useProgramStartDate()

  const weekNumber = Number(weekParam)
  const dayNumber = Number(dayParam)
  const day = getDay(weekNumber, dayNumber)

  const calendarDate =
    searchParams.get('date') ??
    (startDate ? getCalendarDateForProgramDay(startDate, weekNumber, dayNumber) : '')

  const logs = useDayLogs(weekNumber, dayNumber, calendarDate)

  if (!day) {
    return <p className="text-stone-400">Day not found.</p>
  }

  const isRest = day.sessions.every((s) => s.type === 'rest')

  return (
    <div className="space-y-6">
      <header>
        <Link to={`/week/${weekNumber}`} className="text-sm text-emerald-400 hover:underline">
          ← Week {weekNumber}
        </Link>
        <h1 className="mt-2 text-2xl font-bold text-stone-50">{day.label}</h1>
        {calendarDate && (
          <p className="mt-1 text-stone-400">{formatDisplayDate(calendarDate)}</p>
        )}
      </header>

      {isRest ? (
        <div className="rounded-xl border border-stone-700 bg-stone-900/60 p-8 text-center">
          <p className="text-lg font-medium text-stone-200">Rest Day</p>
          <p className="mt-2 text-sm text-stone-400">
            Recovery is part of the program. Focus on sleep, mobility, and nutrition.
          </p>
        </div>
      ) : (
        <ul className="space-y-4">
          {day.sessions.map((session) => {
            const done = isSessionComplete(session.id, logs)
            return (
              <li
                key={session.id}
                className="rounded-xl border border-stone-700 bg-stone-900/60 p-4"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="font-semibold text-stone-100">
                      <AbbreviationText text={session.title} />
                    </p>
                    <p className="text-sm text-stone-400">
                      {getSessionTypeLabel(session.type)}
                    </p>
                  </div>
                  {done && (
                    <span className="shrink-0 text-sm font-medium text-emerald-400">Complete</span>
                  )}
                </div>

                {session.metadata && (
                  <dl className="mt-3 grid gap-1 text-sm text-stone-400">
                    {session.metadata.distance && (
                      <>
                        <dt className="inline font-medium text-stone-500">Distance</dt>
                        <dd>{session.metadata.distance}</dd>
                      </>
                    )}
                    {session.metadata.hrZones && (
                      <>
                        <dt className="inline font-medium text-stone-500">HR zones</dt>
                        <dd>{session.metadata.hrZones}</dd>
                      </>
                    )}
                    {session.metadata.intervals && (
                      <>
                        <dt className="inline font-medium text-stone-500">Intervals</dt>
                        <dd>{session.metadata.intervals.join(', ')}</dd>
                      </>
                    )}
                    {session.metadata.weight && (
                      <>
                        <dt className="inline font-medium text-stone-500">Weight</dt>
                        <dd>{session.metadata.weight}</dd>
                      </>
                    )}
                    {session.metadata.paceTarget && (
                      <>
                        <dt className="inline font-medium text-stone-500">Pace target</dt>
                        <dd>{session.metadata.paceTarget}</dd>
                      </>
                    )}
                  </dl>
                )}

                {session.exercises && session.exercises.length > 0 && (
                  <ul className="mt-3 space-y-1 border-t border-stone-800 pt-3">
                    {session.exercises.map((exercise) => (
                      <li key={exercise.name} className="text-sm text-stone-300">
                        <AbbreviationText text={exercise.name} />
                        <span className="text-stone-500"> — {exercise.prescription}</span>
                        {exercise.perSide && (
                          <span className="text-stone-500"> (each side)</span>
                        )}
                      </li>
                    ))}
                  </ul>
                )}

                {session.type !== 'rest' && calendarDate && (
                  <Link
                    to={`/session/${weekNumber}/${dayNumber}/${session.id}?date=${calendarDate}`}
                    className={`mt-4 block rounded-lg px-4 py-2 text-center text-sm font-medium ${
                      done
                        ? 'bg-stone-800 text-stone-300 hover:bg-stone-700'
                        : 'bg-emerald-700 text-white hover:bg-emerald-600'
                    }`}
                  >
                    {done ? 'View / Edit Session' : 'Start Session'}
                  </Link>
                )}
              </li>
            )
          })}
        </ul>
      )}
    </div>
  )
}
