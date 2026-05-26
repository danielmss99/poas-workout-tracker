export type SessionType =
  | 'circuit'
  | 'easy_run'
  | 'interval_run'
  | 'calisthenics'
  | 'ruck'
  | 'rest'

export type WarmupCategory = 'running' | 'lift'

export interface Exercise {
  name: string
  prescription: string
  perSide?: boolean
}

export interface SessionMetadata {
  distance?: string
  hrZones?: string
  intervals?: string[]
  workRest?: string
  pace?: string
  weight?: string
  paceTarget?: string
  notes?: string[]
}

export interface Session {
  id: string
  type: SessionType
  title: string
  rounds?: number
  amrapMinutes?: number
  totalReps?: boolean
  exercises?: Exercise[]
  metadata?: SessionMetadata
}

export interface DayPlan {
  dayNumber: number
  label: string
  sessions: Session[]
}

export interface WeekPlan {
  weekNumber: number
  days: DayPlan[]
}

export interface Program {
  id: string
  name: string
  totalWeeks: number
  weeks: WeekPlan[]
}

export interface SessionMetrics {
  distance?: number
  distanceUnit?: 'mi' | 'yd' | 'm'
  durationMinutes?: number
  durationSeconds?: number
  pacePerMile?: string
  hrZoneNotes?: string
  roundsCompleted?: number
  weightUsed?: number
  notes?: string
}

export interface ExerciseLogEntry {
  exerciseName: string
  completed: boolean
  leftCompleted?: boolean
  rightCompleted?: boolean
}

export interface SessionLog {
  id?: number
  weekNumber: number
  dayNumber: number
  sessionId: string
  sessionType: SessionType
  sessionTitle: string
  calendarDate: string
  completedAt: string
  warmupCompleted: boolean
  cooldownCompleted: boolean
  exercises: ExerciseLogEntry[]
  metrics: SessionMetrics
  notes?: string
}

export interface StandardDefinition {
  id: string
  name: string
  category: string
  unit: string
  minimum: number | string
  goal: number | string
  higherIsBetter?: boolean
  description?: string
}

export interface StandardAttempt {
  id?: number
  standardId: string
  value: number | string
  recordedAt: string
  notes?: string
}

export interface UserProfile {
  id: number
  programStartDate: string
}

export interface ChecklistItem {
  id: string
  label: string
  prescription?: string
}

export interface WarmupTemplate {
  category: WarmupCategory
  warmup: ChecklistItem[]
  cooldown: ChecklistItem[]
}

export interface GlossaryEntry {
  abbr: string
  definition: string
}
