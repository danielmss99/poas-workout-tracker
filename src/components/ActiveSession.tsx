import { useState } from 'react'
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { getWarmupForSessionType } from '../data/warmups'
import { calculatePacePerMile } from '../lib/programDates'
import { useSessionDraft, useSessionLog } from '../hooks/useSessionLog'
import type { Session } from '../types'
import { AbbreviationText } from './AbbreviationText'
import { ExerciseRow } from './ExerciseRow'
import { WarmupChecklist } from './WarmupChecklist'

type Phase = 'warmup' | 'workout' | 'metrics' | 'cooldown' | 'complete'

export function ActiveSession() {
  const { weekNumber: weekParam, dayNumber: dayParam, sessionId } = useParams()
  const [searchParams] = useSearchParams()

  const weekNumber = Number(weekParam)
  const dayNumber = Number(dayParam)
  const calendarDate = searchParams.get('date') ?? ''

  const { session, existingLog, isLoading, logKey, sessionId: sid } = useSessionLog(
    weekNumber,
    dayNumber,
    sessionId ?? '',
    calendarDate,
  )

  if (!session || !calendarDate) {
    return <p className="text-stone-400">Session not found.</p>
  }

  if (isLoading) {
    return <p className="text-stone-400">Loading session…</p>
  }

  if (session.type === 'rest') {
    return (
      <div className="space-y-4 text-center">
        <h1 className="text-2xl font-bold text-stone-50">Rest Day</h1>
        <p className="text-stone-400">No session to log today.</p>
        <Link to="/" className="text-emerald-400 hover:underline">
          Back to Today
        </Link>
      </div>
    )
  }

  return (
    <SessionWorkflow
      key={logKey}
      session={session}
      existingLog={existingLog}
      weekNumber={weekNumber}
      dayNumber={dayNumber}
      sessionId={sid}
      calendarDate={calendarDate}
    />
  )
}

function SessionWorkflow({
  session,
  existingLog,
  weekNumber,
  dayNumber,
  sessionId,
  calendarDate,
}: {
  session: Session
  existingLog: import('../types').SessionLog | null
  weekNumber: number
  dayNumber: number
  sessionId: string
  calendarDate: string
}) {
  const navigate = useNavigate()
  const {
    warmupChecked,
    cooldownChecked,
    exercises,
    metrics,
    notes,
    setNotes,
    toggleWarmup,
    toggleCooldown,
    toggleExercise,
    updateMetrics,
    save,
  } = useSessionDraft(session, existingLog, weekNumber, dayNumber, sessionId, calendarDate)

  const [phase, setPhase] = useState<Phase>('warmup')
  const [saving, setSaving] = useState(false)

  const warmupTemplate = getWarmupForSessionType(session.type)

  const handleSave = async () => {
    setSaving(true)
    await save()
    setSaving(false)
    setPhase('complete')
  }

  const isRunOrRuck =
    session.type === 'easy_run' ||
    session.type === 'interval_run' ||
    session.type === 'ruck'

  const isCircuitOrCalisthenics =
    session.type === 'circuit' || session.type === 'calisthenics'

  const distanceMiles = metrics.distance ?? parseDistanceFromMetadata(session.metadata?.distance)
  const totalSeconds =
    (metrics.durationMinutes ?? 0) * 60 + (metrics.durationSeconds ?? 0)

  const autoPace =
    distanceMiles && totalSeconds > 0
      ? calculatePacePerMile(distanceMiles, totalSeconds)
      : metrics.pacePerMile

  if (!warmupTemplate) {
    return <p className="text-stone-400">Unable to load warm-up template.</p>
  }

  return (
    <div className="space-y-6">
      <header>
        <Link
          to={`/day/${weekNumber}/${dayNumber}?date=${calendarDate}`}
          className="text-sm text-emerald-400 hover:underline"
        >
          ← Back to day
        </Link>
        <h1 className="mt-2 text-2xl font-bold text-stone-50">
          <AbbreviationText text={session.title} />
        </h1>
      </header>

      <div className="flex gap-1">
        {(['warmup', 'workout', 'metrics', 'cooldown'] as Phase[]).map((step) => (
          <div
            key={step}
            className={`h-1 flex-1 rounded-full ${
              phase === step || isPhasePast(phase, step)
                ? 'bg-emerald-600'
                : 'bg-stone-800'
            }`}
          />
        ))}
      </div>

      {phase === 'warmup' && (
        <>
          <WarmupChecklist
            title="Warm-Up"
            items={warmupTemplate.warmup}
            checked={warmupChecked}
            onToggle={toggleWarmup}
          />
          <button
            type="button"
            onClick={() => setPhase('workout')}
            className="w-full rounded-xl bg-emerald-700 py-3 font-semibold text-white hover:bg-emerald-600"
          >
            Continue to Workout
          </button>
        </>
      )}

      {phase === 'workout' && (
        <>
          {session.amrapMinutes && (
            <div className="rounded-lg border border-amber-700/40 bg-amber-950/20 px-4 py-3 text-sm text-amber-200">
              AMRAP: complete as many rounds as possible in {session.amrapMinutes} minutes.
            </div>
          )}
          {session.rounds && !session.amrapMinutes && !session.totalReps && (
            <p className="text-sm text-stone-400">
              Complete {session.rounds} round{session.rounds > 1 ? 's' : ''} of each exercise.
            </p>
          )}
          {session.totalReps && (
            <p className="text-sm text-stone-400">
              Total reps — break up sets as needed throughout the session.
            </p>
          )}

          <div className="space-y-2">
            {(session.exercises ?? []).map((exercise, index) => (
              <ExerciseRow
                key={`${exercise.name}-${index}`}
                exercise={exercise}
                log={exercises[index] ?? { exerciseName: exercise.name, completed: false }}
                index={index}
                onToggle={toggleExercise}
              />
            ))}
          </div>

          <button
            type="button"
            onClick={() => setPhase('metrics')}
            className="w-full rounded-xl bg-emerald-700 py-3 font-semibold text-white hover:bg-emerald-600"
          >
            Log Metrics
          </button>
        </>
      )}

      {phase === 'metrics' && (
        <>
          <section className="space-y-4 rounded-xl border border-stone-700 bg-stone-900/60 p-4">
            <h3 className="font-semibold text-stone-100">Session Metrics</h3>

            {isRunOrRuck && (
              <>
                <MetricField
                  label="Distance (miles)"
                  type="number"
                  step="0.1"
                  value={metrics.distance ?? ''}
                  onChange={(v) => updateMetrics({ distance: v ? Number(v) : undefined })}
                />
                <div className="grid grid-cols-2 gap-3">
                  <MetricField
                    label="Minutes"
                    type="number"
                    value={metrics.durationMinutes ?? ''}
                    onChange={(v) =>
                      updateMetrics({ durationMinutes: v ? Number(v) : undefined })
                    }
                  />
                  <MetricField
                    label="Seconds"
                    type="number"
                    value={metrics.durationSeconds ?? ''}
                    onChange={(v) =>
                      updateMetrics({ durationSeconds: v ? Number(v) : undefined })
                    }
                  />
                </div>
                {autoPace && (
                  <p className="text-sm text-stone-400">Pace: {autoPace} / mile</p>
                )}
                <MetricField
                  label="HR zone notes"
                  value={metrics.hrZoneNotes ?? ''}
                  onChange={(v) => updateMetrics({ hrZoneNotes: v || undefined })}
                />
              </>
            )}

            {isCircuitOrCalisthenics && (
              <>
                {(session.amrapMinutes || session.rounds) && (
                  <MetricField
                    label="Rounds completed"
                    type="number"
                    value={metrics.roundsCompleted ?? ''}
                    onChange={(v) =>
                      updateMetrics({ roundsCompleted: v ? Number(v) : undefined })
                    }
                  />
                )}
                <MetricField
                  label="Weight used (lb, optional)"
                  type="number"
                  value={metrics.weightUsed ?? ''}
                  onChange={(v) =>
                    updateMetrics({ weightUsed: v ? Number(v) : undefined })
                  }
                />
              </>
            )}

            <label className="block">
              <span className="text-sm text-stone-400">Notes</span>
              <textarea
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                rows={3}
                className="mt-1 w-full rounded-lg border border-stone-600 bg-stone-800 px-3 py-2 text-sm text-stone-100"
              />
            </label>
          </section>

          <button
            type="button"
            onClick={() => setPhase('cooldown')}
            className="w-full rounded-xl bg-emerald-700 py-3 font-semibold text-white hover:bg-emerald-600"
          >
            Continue to Cool-Down
          </button>
        </>
      )}

      {phase === 'cooldown' && (
        <>
          <WarmupChecklist
            title="Cool-Down"
            items={warmupTemplate.cooldown}
            checked={cooldownChecked}
            onToggle={toggleCooldown}
          />
          <button
            type="button"
            onClick={() => void handleSave()}
            disabled={saving}
            className="w-full rounded-xl bg-emerald-700 py-3 font-semibold text-white hover:bg-emerald-600 disabled:opacity-50"
          >
            {saving ? 'Saving…' : 'Complete Session'}
          </button>
        </>
      )}

      {phase === 'complete' && (
        <div className="space-y-4 text-center">
          <div className="rounded-xl border border-emerald-800/50 bg-emerald-950/30 p-8">
            <p className="text-2xl">✓</p>
            <p className="mt-2 text-lg font-semibold text-emerald-300">Session Complete</p>
          </div>
          <button
            type="button"
            onClick={() => navigate(`/day/${weekNumber}/${dayNumber}?date=${calendarDate}`)}
            className="w-full rounded-xl bg-stone-800 py-3 font-medium text-stone-200 hover:bg-stone-700"
          >
            Back to Day
          </button>
          <Link to="/" className="block text-emerald-400 hover:underline">
            Return to Today
          </Link>
        </div>
      )}
    </div>
  )
}

function MetricField({
  label,
  value,
  onChange,
  type = 'text',
  step,
}: {
  label: string
  value: string | number
  onChange: (value: string) => void
  type?: string
  step?: string
}) {
  return (
    <label className="block">
      <span className="text-sm text-stone-400">{label}</span>
      <input
        type={type}
        step={step}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="mt-1 w-full rounded-lg border border-stone-600 bg-stone-800 px-3 py-2 text-sm text-stone-100"
      />
    </label>
  )
}

function isPhasePast(current: Phase, step: Phase): boolean {
  const order: Phase[] = ['warmup', 'workout', 'metrics', 'cooldown', 'complete']
  return order.indexOf(current) > order.indexOf(step)
}

function parseDistanceFromMetadata(distance?: string): number | undefined {
  if (!distance) return undefined
  const match = distance.match(/([\d.]+)\s*mile/)
  return match ? Number(match[1]) : undefined
}
