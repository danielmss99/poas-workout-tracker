import { poasProgram } from '../data/poas-program'
import type { DayPlan, WeekPlan } from '../types'

const MS_PER_DAY = 24 * 60 * 60 * 1000

export function parseLocalDate(dateStr: string): Date {
  const [year, month, day] = dateStr.split('-').map(Number)
  return new Date(year, month - 1, day)
}

export function formatLocalDate(date: Date): string {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

export function addDays(date: Date, days: number): Date {
  const result = new Date(date)
  result.setDate(result.getDate() + days)
  return result
}

export function getProgramDayOffset(startDate: string, targetDate: string): number {
  const start = parseLocalDate(startDate)
  const target = parseLocalDate(targetDate)
  start.setHours(0, 0, 0, 0)
  target.setHours(0, 0, 0, 0)
  return Math.floor((target.getTime() - start.getTime()) / MS_PER_DAY)
}

export function resolveProgramPosition(
  startDate: string,
  targetDate: string = formatLocalDate(new Date()),
): { weekNumber: number; dayNumber: number; calendarDate: string; isBeforeStart: boolean; isAfterProgram: boolean } {
  const offset = getProgramDayOffset(startDate, targetDate)

  if (offset < 0) {
    return {
      weekNumber: 1,
      dayNumber: 1,
      calendarDate: targetDate,
      isBeforeStart: true,
      isAfterProgram: false,
    }
  }

  const totalDays = poasProgram.totalWeeks * 7
  if (offset >= totalDays) {
    return {
      weekNumber: poasProgram.totalWeeks,
      dayNumber: 7,
      calendarDate: targetDate,
      isBeforeStart: false,
      isAfterProgram: true,
    }
  }

  const weekNumber = Math.floor(offset / 7) + 1
  const dayNumber = (offset % 7) + 1

  return {
    weekNumber,
    dayNumber,
    calendarDate: targetDate,
    isBeforeStart: false,
    isAfterProgram: false,
  }
}

export function getCalendarDateForProgramDay(startDate: string, weekNumber: number, dayNumber: number): string {
  const offset = (weekNumber - 1) * 7 + (dayNumber - 1)
  return formatLocalDate(addDays(parseLocalDate(startDate), offset))
}

export function getWeekPlan(weekNumber: number): WeekPlan | undefined {
  return poasProgram.weeks.find((w) => w.weekNumber === weekNumber)
}

export function getDayPlan(weekNumber: number, dayNumber: number): DayPlan | undefined {
  return getWeekPlan(weekNumber)?.days.find((d) => d.dayNumber === dayNumber)
}

export function countTrainingSessions(week: WeekPlan): number {
  return week.days.reduce(
    (sum, day) => sum + day.sessions.filter((s) => s.type !== 'rest').length,
    0,
  )
}

export function countProgramTrainingSessions(): number {
  return poasProgram.weeks.reduce((sum, week) => sum + countTrainingSessions(week), 0)
}

export function formatDisplayDate(dateStr: string): string {
  return parseLocalDate(dateStr).toLocaleDateString(undefined, {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
  })
}

export function getSessionTypeLabel(type: string): string {
  const labels: Record<string, string> = {
    circuit: 'Circuit',
    easy_run: 'Easy Run',
    interval_run: 'Interval Run',
    calisthenics: 'Calisthenics',
    ruck: 'Ruck',
    rest: 'Rest',
  }
  return labels[type] ?? type
}

export function getSessionTypeColor(type: string): string {
  const colors: Record<string, string> = {
    circuit: 'bg-amber-900/50 text-amber-200 border-amber-700',
    easy_run: 'bg-emerald-900/50 text-emerald-200 border-emerald-700',
    interval_run: 'bg-sky-900/50 text-sky-200 border-sky-700',
    calisthenics: 'bg-violet-900/50 text-violet-200 border-violet-700',
    ruck: 'bg-stone-700/50 text-stone-200 border-stone-600',
    rest: 'bg-zinc-800 text-zinc-400 border-zinc-700',
  }
  return colors[type] ?? 'bg-zinc-800 text-zinc-300 border-zinc-700'
}

export function parseTimeToSeconds(value: string): number | null {
  const parts = value.split(':').map(Number)
  if (parts.some((p) => Number.isNaN(p))) return null
  if (parts.length === 2) return parts[0] * 60 + parts[1]
  if (parts.length === 3) return parts[0] * 3600 + parts[1] * 60 + parts[2]
  return null
}

export function formatSecondsAsTime(totalSeconds: number): string {
  const hours = Math.floor(totalSeconds / 3600)
  const minutes = Math.floor((totalSeconds % 3600) / 60)
  const seconds = totalSeconds % 60
  if (hours > 0) {
    return `${hours}:${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`
  }
  return `${minutes}:${String(seconds).padStart(2, '0')}`
}

export function compareStandardValues(
  value: number | string,
  target: number | string,
  higherIsBetter: boolean,
): 'above' | 'below' | 'met' {
  if (typeof value === 'number' && typeof target === 'number') {
    if (value === target) return 'met'
    if (higherIsBetter) return value >= target ? 'met' : 'below'
    return value <= target ? 'met' : 'above'
  }

  const valueSeconds = typeof value === 'string' ? parseTimeToSeconds(value) : value
  const targetSeconds = typeof target === 'string' ? parseTimeToSeconds(target) : target
  if (valueSeconds === null || targetSeconds === null) return 'below'

  if (valueSeconds === targetSeconds) return 'met'
  if (higherIsBetter) return valueSeconds >= targetSeconds ? 'met' : 'below'
  return valueSeconds <= targetSeconds ? 'met' : 'above'
}

export function calculatePacePerMile(distanceMiles: number, totalSeconds: number): string {
  if (distanceMiles <= 0 || totalSeconds <= 0) return ''
  const paceSeconds = totalSeconds / distanceMiles
  return formatSecondsAsTime(Math.round(paceSeconds))
}
