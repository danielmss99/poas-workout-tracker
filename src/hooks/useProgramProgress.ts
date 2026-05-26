import { useLiveQuery } from 'dexie-react-hooks'
import { useMemo } from 'react'
import { poasProgram } from '../data/poas-program'
import {
  db,
  getProgramStartDate,
  getSessionLogsForDay,
  getWeekCompletionStats,
} from '../db'
import {
  countTrainingSessions,
  formatLocalDate,
  getCalendarDateForProgramDay,
  getDayPlan,
  getWeekPlan,
  resolveProgramPosition,
} from '../lib/programDates'
import type { DayPlan, SessionLog } from '../types'

export function useProgramStartDate() {
  return useLiveQuery(() => getProgramStartDate(), [])
}

export function useTodayPosition(startDate: string | null | undefined) {
  return useMemo(() => {
    if (!startDate) return null
    return resolveProgramPosition(startDate, formatLocalDate(new Date()))
  }, [startDate])
}

export function useDayLogs(
  weekNumber: number,
  dayNumber: number,
  calendarDate?: string,
) {
  return useLiveQuery(
    () => getSessionLogsForDay(weekNumber, dayNumber, calendarDate),
    [weekNumber, dayNumber, calendarDate],
  )
}

export function useWeekStats(weekNumber: number) {
  const week = getWeekPlan(weekNumber)
  const totalSessions = week ? countTrainingSessions(week) : 0

  return useLiveQuery(
    () => getWeekCompletionStats(weekNumber, totalSessions),
    [weekNumber, totalSessions],
  )
}

export function useDashboardStats(startDate: string | null | undefined) {
  const today = useTodayPosition(startDate)
  const weekStats = useWeekStats(today?.weekNumber ?? 1)
  const allLogs = useLiveQuery(() => db.sessionLogs.toArray(), [])

  const todayDay = today ? getDayPlan(today.weekNumber, today.dayNumber) : undefined
  const todayLogs = useLiveQuery(
    async () => {
      if (!today) return []
      return getSessionLogsForDay(today.weekNumber, today.dayNumber, today.calendarDate)
    },
    [today?.weekNumber, today?.dayNumber, today?.calendarDate],
  )

  const completedToday = todayLogs?.length ?? 0
  const totalToday =
    todayDay?.sessions.filter((s) => s.type !== 'rest').length ?? 0

  const streak = useMemo(() => {
    if (!startDate || !allLogs) return 0
    let streakCount = 0
    const position = resolveProgramPosition(startDate)
    let week = position.weekNumber
    let day = position.dayNumber

    while (week >= 1) {
      const dayPlan = getDayPlan(week, day)
      if (!dayPlan) break

      const trainingSessions = dayPlan.sessions.filter((s) => s.type !== 'rest')
      if (trainingSessions.length === 0) {
        if (day === 1) {
          week -= 1
          day = 7
        } else {
          day -= 1
        }
        continue
      }

      const calDate = getCalendarDateForProgramDay(startDate, week, day)
      const dayLogs = allLogs.filter(
        (l) =>
          l.weekNumber === week &&
          l.dayNumber === day &&
          l.calendarDate === calDate,
      )
      const completedIds = new Set(dayLogs.map((l) => l.sessionId))
      const allDone = trainingSessions.every((s) => completedIds.has(s.id))

      if (!allDone) break
      streakCount += 1

      if (day === 1) {
        week -= 1
        day = 7
      } else {
        day -= 1
      }
    }

    return streakCount
  }, [startDate, allLogs])

  const totalCompleted = allLogs?.length ?? 0
  const totalProgramSessions = poasProgram.weeks.reduce(
    (sum, w) => sum + countTrainingSessions(w),
    0,
  )

  return {
    today,
    todayDay,
    todayLogs: todayLogs ?? [],
    completedToday,
    totalToday,
    weekStats,
    streak,
    totalCompleted,
    totalProgramSessions,
  }
}

export function isSessionComplete(
  sessionId: string,
  logs: SessionLog[] | undefined,
): boolean {
  return logs?.some((l) => l.sessionId === sessionId) ?? false
}

export function getDayCompletionPercent(
  day: DayPlan,
  logs: SessionLog[] | undefined,
): number {
  const training = day.sessions.filter((s) => s.type !== 'rest')
  if (training.length === 0) return 100
  const completed = training.filter((s) => isSessionComplete(s.id, logs)).length
  return Math.round((completed / training.length) * 100)
}
