import { useLiveQuery } from 'dexie-react-hooks'
import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { deleteSessionLog, getAllSessionLogs } from '../db'
import { formatDisplayDate, getSessionTypeLabel } from '../lib/programDates'
import type { SessionLog, SessionType } from '../types'

const ALL_TYPES: SessionType[] = [
  'circuit',
  'easy_run',
  'interval_run',
  'calisthenics',
  'ruck',
]

export function HistoryList() {
  const logs = useLiveQuery(() => getAllSessionLogs(), [])
  const [weekFilter, setWeekFilter] = useState<number | 'all'>('all')
  const [typeFilter, setTypeFilter] = useState<SessionType | 'all'>('all')
  const [expandedId, setExpandedId] = useState<number | null>(null)

  const filtered = useMemo(() => {
    return (logs ?? []).filter((log) => {
      if (weekFilter !== 'all' && log.weekNumber !== weekFilter) return false
      if (typeFilter !== 'all' && log.sessionType !== typeFilter) return false
      return true
    })
  }, [logs, weekFilter, typeFilter])

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-2xl font-bold text-stone-50">History</h1>
        <p className="mt-1 text-stone-400">{filtered.length} logged sessions</p>
      </header>

      <div className="flex flex-wrap gap-2">
        <select
          value={weekFilter}
          onChange={(e) =>
            setWeekFilter(e.target.value === 'all' ? 'all' : Number(e.target.value))
          }
          className="rounded-lg border border-stone-600 bg-stone-800 px-3 py-2 text-sm text-stone-100"
        >
          <option value="all">All weeks</option>
          {Array.from({ length: 8 }, (_, i) => i + 1).map((w) => (
            <option key={w} value={w}>
              Week {w}
            </option>
          ))}
        </select>

        <select
          value={typeFilter}
          onChange={(e) => setTypeFilter(e.target.value as SessionType | 'all')}
          className="rounded-lg border border-stone-600 bg-stone-800 px-3 py-2 text-sm text-stone-100"
        >
          <option value="all">All types</option>
          {ALL_TYPES.map((type) => (
            <option key={type} value={type}>
              {getSessionTypeLabel(type)}
            </option>
          ))}
        </select>
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-xl border border-stone-700 bg-stone-900/60 p-8 text-center text-stone-400">
          No sessions logged yet. Complete a workout to see it here.
        </div>
      ) : (
        <ul className="space-y-3">
          {filtered.map((log) => (
            <HistoryItem
              key={log.id}
              log={log}
              expanded={expandedId === log.id}
              onToggle={() => setExpandedId(expandedId === log.id ? null : log.id ?? null)}
              onDelete={async () => {
                if (log.id) {
                  await deleteSessionLog(log.id)
                  setExpandedId(null)
                }
              }}
            />
          ))}
        </ul>
      )}
    </div>
  )
}

function HistoryItem({
  log,
  expanded,
  onToggle,
  onDelete,
}: {
  log: SessionLog
  expanded: boolean
  onToggle: () => void
  onDelete: () => void
}) {
  return (
    <li className="rounded-xl border border-stone-700 bg-stone-900/60 p-4">
      <button type="button" onClick={onToggle} className="w-full text-left">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="font-medium text-stone-100">{log.sessionTitle}</p>
            <p className="text-sm text-stone-400">
              Week {log.weekNumber}, Day {log.dayNumber} ·{' '}
              {getSessionTypeLabel(log.sessionType)}
            </p>
            <p className="text-sm text-stone-500">
              {formatDisplayDate(log.calendarDate)}
            </p>
          </div>
          <span className="text-stone-500">{expanded ? '▲' : '▼'}</span>
        </div>
      </button>

      {expanded && (
        <div className="mt-4 space-y-3 border-t border-stone-800 pt-4 text-sm">
          {log.metrics.distance && (
            <p className="text-stone-400">
              Distance: <span className="text-stone-200">{log.metrics.distance} mi</span>
            </p>
          )}
          {(log.metrics.durationMinutes || log.metrics.durationSeconds) && (
            <p className="text-stone-400">
              Duration:{' '}
              <span className="text-stone-200">
                {log.metrics.durationMinutes ?? 0}m {log.metrics.durationSeconds ?? 0}s
              </span>
            </p>
          )}
          {log.metrics.roundsCompleted && (
            <p className="text-stone-400">
              Rounds:{' '}
              <span className="text-stone-200">{log.metrics.roundsCompleted}</span>
            </p>
          )}
          {log.notes && (
            <p className="text-stone-400">
              Notes: <span className="text-stone-200">{log.notes}</span>
            </p>
          )}

          <div className="flex gap-3">
            <Link
              to={`/session/${log.weekNumber}/${log.dayNumber}/${log.sessionId}?date=${log.calendarDate}`}
              className="text-emerald-400 hover:underline"
            >
              Edit session
            </Link>
            <button
              type="button"
              onClick={onDelete}
              className="text-red-400 hover:underline"
            >
              Delete
            </button>
          </div>
        </div>
      )}
    </li>
  )
}
