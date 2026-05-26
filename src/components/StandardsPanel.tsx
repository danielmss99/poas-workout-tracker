import { useLiveQuery } from 'dexie-react-hooks'
import { useState } from 'react'
import { poasStandards } from '../data/poas-standards'
import {
  deleteStandardAttempt,
  getStandardAttempts,
  saveStandardAttempt,
} from '../db'
import { compareStandardValues, formatLocalDate } from '../lib/programDates'
import type { StandardAttempt } from '../types'

export function StandardsPanel() {
  const attempts = useLiveQuery(() => getStandardAttempts(), [])
  const [expandedId, setExpandedId] = useState<string | null>(null)
  const [formValues, setFormValues] = useState<Record<string, { value: string; date: string; notes: string }>>({})

  const latestByStandard = new Map<string, StandardAttempt>()
  for (const attempt of attempts ?? []) {
    if (!latestByStandard.has(attempt.standardId)) {
      latestByStandard.set(attempt.standardId, attempt)
    }
  }

  const handleLog = async (standardId: string) => {
    const form = formValues[standardId]
    if (!form?.value || !form?.date) return

    const standard = poasStandards.find((s) => s.id === standardId)
    const numericValue = Number(form.value)
    const value =
      standard?.unit === 'time' || Number.isNaN(numericValue)
        ? form.value
        : numericValue

    await saveStandardAttempt({
      standardId,
      value,
      recordedAt: form.date,
      notes: form.notes || undefined,
    })

    setFormValues((prev) => ({
      ...prev,
      [standardId]: { value: '', date: formatLocalDate(new Date()), notes: '' },
    }))
    setExpandedId(null)
  }

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-2xl font-bold text-stone-50">POAS Standards</h1>
        <p className="mt-1 text-stone-400">Track benchmark attempts against minimum and goal targets</p>
      </header>

      <div className="space-y-4">
        {poasStandards.map((standard) => {
          const latest = latestByStandard.get(standard.id)
          const status = latest
            ? compareStandardValues(
                latest.value,
                standard.goal,
                standard.higherIsBetter ?? true,
              )
            : null

          return (
            <article
              key={standard.id}
              className="rounded-xl border border-stone-700 bg-stone-900/60 p-4"
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h2 className="font-semibold text-stone-100">{standard.name}</h2>
                  {standard.description && (
                    <p className="mt-1 text-sm text-stone-500">{standard.description}</p>
                  )}
                </div>
                {status && (
                  <span
                    className={`shrink-0 rounded-full px-2 py-1 text-xs font-medium ${
                      status === 'met'
                        ? 'bg-emerald-900/50 text-emerald-300'
                        : 'bg-amber-900/50 text-amber-300'
                    }`}
                  >
                    {status === 'met' ? 'At goal' : 'Below goal'}
                  </span>
                )}
              </div>

              <dl className="mt-3 grid grid-cols-2 gap-2 text-sm">
                <div>
                  <dt className="text-stone-500">Minimum</dt>
                  <dd className="font-medium text-stone-200">
                    {standard.minimum} {standard.unit}
                  </dd>
                </div>
                <div>
                  <dt className="text-stone-500">Goal</dt>
                  <dd className="font-medium text-emerald-400">
                    {standard.goal} {standard.unit}
                  </dd>
                </div>
              </dl>

              {latest && (
                <p className="mt-3 text-sm text-stone-400">
                  Latest: <span className="text-stone-200">{String(latest.value)}</span> on{' '}
                  {latest.recordedAt}
                </p>
              )}

              <button
                type="button"
                onClick={() =>
                  setExpandedId(expandedId === standard.id ? null : standard.id)
                }
                className="mt-3 text-sm font-medium text-emerald-400 hover:underline"
              >
                {expandedId === standard.id ? 'Cancel' : 'Log attempt'}
              </button>

              {expandedId === standard.id && (
                <div className="mt-3 space-y-3 border-t border-stone-800 pt-3">
                  <input
                    type={standard.unit === 'time' ? 'text' : 'number'}
                    placeholder={standard.unit === 'time' ? 'MM:SS or H:MM:SS' : 'Value'}
                    value={formValues[standard.id]?.value ?? ''}
                    onChange={(e) =>
                      setFormValues((prev) => ({
                        ...prev,
                        [standard.id]: {
                          value: e.target.value,
                          date: prev[standard.id]?.date ?? formatLocalDate(new Date()),
                          notes: prev[standard.id]?.notes ?? '',
                        },
                      }))
                    }
                    className="w-full rounded-lg border border-stone-600 bg-stone-800 px-3 py-2 text-sm text-stone-100"
                  />
                  <input
                    type="date"
                    value={formValues[standard.id]?.date ?? formatLocalDate(new Date())}
                    onChange={(e) =>
                      setFormValues((prev) => ({
                        ...prev,
                        [standard.id]: {
                          value: prev[standard.id]?.value ?? '',
                          date: e.target.value,
                          notes: prev[standard.id]?.notes ?? '',
                        },
                      }))
                    }
                    className="w-full rounded-lg border border-stone-600 bg-stone-800 px-3 py-2 text-sm text-stone-100"
                  />
                  <input
                    type="text"
                    placeholder="Notes (optional)"
                    value={formValues[standard.id]?.notes ?? ''}
                    onChange={(e) =>
                      setFormValues((prev) => ({
                        ...prev,
                        [standard.id]: {
                          value: prev[standard.id]?.value ?? '',
                          date: prev[standard.id]?.date ?? formatLocalDate(new Date()),
                          notes: e.target.value,
                        },
                      }))
                    }
                    className="w-full rounded-lg border border-stone-600 bg-stone-800 px-3 py-2 text-sm text-stone-100"
                  />
                  <button
                    type="button"
                    onClick={() => handleLog(standard.id)}
                    className="w-full rounded-lg bg-emerald-700 py-2 text-sm font-medium text-white hover:bg-emerald-600"
                  >
                    Save Attempt
                  </button>
                </div>
              )}

              <StandardHistory standardId={standard.id} onDelete={deleteStandardAttempt} />
            </article>
          )
        })}
      </div>
    </div>
  )
}

function StandardHistory({
  standardId,
  onDelete,
}: {
  standardId: string
  onDelete: (id: number) => Promise<void>
}) {
  const attempts = useLiveQuery(() => getStandardAttempts(standardId), [standardId])

  if (!attempts?.length) return null

  return (
    <ul className="mt-3 space-y-1 border-t border-stone-800 pt-3">
      {attempts.slice(0, 5).map((attempt) => (
        <li
          key={attempt.id}
          className="flex items-center justify-between text-sm text-stone-400"
        >
          <span>
            {attempt.recordedAt}: {String(attempt.value)}
            {attempt.notes && ` — ${attempt.notes}`}
          </span>
          {attempt.id && (
            <button
              type="button"
              onClick={() => onDelete(attempt.id!)}
              className="text-red-400 hover:underline"
            >
              Delete
            </button>
          )}
        </li>
      ))}
    </ul>
  )
}
