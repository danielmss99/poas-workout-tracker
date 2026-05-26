import Dexie, { type EntityTable } from 'dexie'
import type { SessionLog, StandardAttempt, UserProfile } from '../types'

class PoasDatabase extends Dexie {
  userProfile!: EntityTable<UserProfile, 'id'>
  sessionLogs!: EntityTable<SessionLog, 'id'>
  standardAttempts!: EntityTable<StandardAttempt, 'id'>

  constructor() {
    super('PoasWorkoutTracker')
    this.version(1).stores({
      userProfile: '++id',
      sessionLogs: '++id, weekNumber, dayNumber, sessionId, calendarDate, sessionType, completedAt',
      standardAttempts: '++id, standardId, recordedAt',
    })
  }
}

export const db = new PoasDatabase()

export async function getProgramStartDate(): Promise<string | null> {
  const profile = await db.userProfile.orderBy('id').first()
  return profile?.programStartDate ?? null
}

export async function setProgramStartDate(date: string): Promise<void> {
  const existing = await db.userProfile.orderBy('id').first()
  if (existing?.id) {
    await db.userProfile.update(existing.id, { programStartDate: date })
  } else {
    await db.userProfile.add({ id: 1, programStartDate: date })
  }
}

export async function getSessionLogsForDay(
  weekNumber: number,
  dayNumber: number,
  calendarDate?: string,
): Promise<SessionLog[]> {
  let query = db.sessionLogs.where({ weekNumber, dayNumber })
  if (calendarDate) {
    query = query.and((log) => log.calendarDate === calendarDate)
  }
  return query.toArray()
}

export async function getSessionLogBySessionId(
  weekNumber: number,
  dayNumber: number,
  sessionId: string,
  calendarDate: string,
): Promise<SessionLog | undefined> {
  return db.sessionLogs
    .where({ weekNumber, dayNumber, sessionId, calendarDate })
    .first()
}

export async function saveSessionLog(log: SessionLog): Promise<number> {
  if (log.id) {
    await db.sessionLogs.put(log)
    return log.id
  }
  return (await db.sessionLogs.add(log)) as number
}

export async function deleteSessionLog(id: number): Promise<void> {
  await db.sessionLogs.delete(id)
}

export async function getAllSessionLogs(): Promise<SessionLog[]> {
  return db.sessionLogs.orderBy('completedAt').reverse().toArray()
}

export async function getStandardAttempts(standardId?: string): Promise<StandardAttempt[]> {
  if (standardId) {
    return db.standardAttempts.where({ standardId }).reverse().sortBy('recordedAt')
  }
  return db.standardAttempts.orderBy('recordedAt').reverse().toArray()
}

export async function saveStandardAttempt(attempt: StandardAttempt): Promise<number> {
  if (attempt.id) {
    await db.standardAttempts.put(attempt)
    return attempt.id
  }
  return (await db.standardAttempts.add(attempt)) as number
}

export async function deleteStandardAttempt(id: number): Promise<void> {
  await db.standardAttempts.delete(id)
}

export async function getCompletedSessionCount(): Promise<number> {
  return db.sessionLogs.count()
}

export async function getWeekCompletionStats(
  weekNumber: number,
  totalSessions: number,
): Promise<{ completed: number; total: number; percent: number }> {
  const logs = await db.sessionLogs.where({ weekNumber }).toArray()
  const uniqueSessions = new Set(logs.map((l) => `${l.dayNumber}-${l.sessionId}`))
  const completed = uniqueSessions.size
  return {
    completed,
    total: totalSessions,
    percent: totalSessions > 0 ? Math.round((completed / totalSessions) * 100) : 0,
  }
}
