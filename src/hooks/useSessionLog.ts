import { useCallback, useState } from 'react'
import { useLiveQuery } from 'dexie-react-hooks'
import { getSession } from '../data/poas-program'
import { getWarmupForSessionType } from '../data/warmups'
import {
  getSessionLogBySessionId,
  saveSessionLog,
} from '../db'
import type {
  ExerciseLogEntry,
  Session,
  SessionLog,
  SessionMetrics,
} from '../types'

function buildExerciseLogs(session: Session): ExerciseLogEntry[] {
  return (session.exercises ?? []).map((exercise) => ({
    exerciseName: exercise.name,
    completed: false,
    ...(exercise.perSide ? { leftCompleted: false, rightCompleted: false } : {}),
  }))
}

function buildWarmupChecked(session: Session, completed: boolean): Record<string, boolean> {
  if (!completed) return {}
  const template = getWarmupForSessionType(session.type)
  if (!template) return {}
  return Object.fromEntries(template.warmup.map((item) => [item.id, true]))
}

function buildCooldownChecked(session: Session, completed: boolean): Record<string, boolean> {
  if (!completed) return {}
  const template = getWarmupForSessionType(session.type)
  if (!template) return {}
  return Object.fromEntries(template.cooldown.map((item) => [item.id, true]))
}

function createInitialState(session: Session, existingLog: SessionLog | null | undefined) {
  if (existingLog) {
    return {
      warmupChecked: buildWarmupChecked(session, existingLog.warmupCompleted),
      cooldownChecked: buildCooldownChecked(session, existingLog.cooldownCompleted),
      exercises: existingLog.exercises,
      metrics: existingLog.metrics,
      notes: existingLog.notes ?? '',
    }
  }

  return {
    warmupChecked: {} as Record<string, boolean>,
    cooldownChecked: {} as Record<string, boolean>,
    exercises: buildExerciseLogs(session),
    metrics: {} as SessionMetrics,
    notes: '',
  }
}

export function useSessionLog(
  weekNumber: number,
  dayNumber: number,
  sessionId: string,
  calendarDate: string,
) {
  const session = getSession(weekNumber, dayNumber, sessionId)
  const existingLog = useLiveQuery(
    () => getSessionLogBySessionId(weekNumber, dayNumber, sessionId, calendarDate),
    [weekNumber, dayNumber, sessionId, calendarDate],
  )

  const isLoading = Boolean(calendarDate && session && existingLog === undefined)
  const logKey = `${weekNumber}-${dayNumber}-${sessionId}-${calendarDate}-${existingLog?.id ?? 'new'}`

  return {
    session,
    existingLog: existingLog ?? null,
    isLoading,
    logKey,
    weekNumber,
    dayNumber,
    sessionId,
    calendarDate,
  }
}

export function useSessionDraft(
  session: Session,
  existingLog: SessionLog | null,
  weekNumber: number,
  dayNumber: number,
  sessionId: string,
  calendarDate: string,
) {
  const initial = createInitialState(session, existingLog)
  const [warmupChecked, setWarmupChecked] = useState(initial.warmupChecked)
  const [cooldownChecked, setCooldownChecked] = useState(initial.cooldownChecked)
  const [exercises, setExercises] = useState(initial.exercises)
  const [metrics, setMetrics] = useState(initial.metrics)
  const [notes, setNotes] = useState(initial.notes)

  const toggleWarmup = useCallback((id: string) => {
    setWarmupChecked((prev) => ({ ...prev, [id]: !prev[id] }))
  }, [])

  const toggleCooldown = useCallback((id: string) => {
    setCooldownChecked((prev) => ({ ...prev, [id]: !prev[id] }))
  }, [])

  const toggleExercise = useCallback((index: number, side?: 'left' | 'right') => {
    setExercises((prev) =>
      prev.map((entry, i) => {
        if (i !== index) return entry
        if (side === 'left') {
          return { ...entry, leftCompleted: !entry.leftCompleted }
        }
        if (side === 'right') {
          return { ...entry, rightCompleted: !entry.rightCompleted }
        }
        return { ...entry, completed: !entry.completed }
      }),
    )
  }, [])

  const updateMetrics = useCallback((updates: Partial<SessionMetrics>) => {
    setMetrics((prev) => ({ ...prev, ...updates }))
  }, [])

  const warmupComplete =
    Object.keys(warmupChecked).length > 0 &&
    Object.values(warmupChecked).every(Boolean)

  const cooldownComplete =
    Object.keys(cooldownChecked).length > 0 &&
    Object.values(cooldownChecked).every(Boolean)

  const save = useCallback(async () => {
    const log: SessionLog = {
      ...(existingLog?.id ? { id: existingLog.id } : {}),
      weekNumber,
      dayNumber,
      sessionId,
      sessionType: session.type,
      sessionTitle: session.title,
      calendarDate,
      completedAt: new Date().toISOString(),
      warmupCompleted: warmupComplete,
      cooldownCompleted: cooldownComplete,
      exercises,
      metrics,
      notes: notes || undefined,
    }

    return saveSessionLog(log)
  }, [
    session,
    existingLog,
    weekNumber,
    dayNumber,
    sessionId,
    calendarDate,
    warmupComplete,
    cooldownComplete,
    exercises,
    metrics,
    notes,
  ])

  return {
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
    warmupComplete,
    cooldownComplete,
    save,
  }
}
