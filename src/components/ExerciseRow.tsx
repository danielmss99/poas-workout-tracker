import type { Exercise, ExerciseLogEntry } from '../types'
import { AbbreviationText } from './AbbreviationText'

interface ExerciseRowProps {
  exercise: Exercise
  log: ExerciseLogEntry
  index: number
  onToggle: (index: number, side?: 'left' | 'right') => void
}

export function ExerciseRow({ exercise, log, index, onToggle }: ExerciseRowProps) {
  if (exercise.perSide) {
    return (
      <div className="rounded-lg border border-stone-700 bg-stone-900/40 p-3">
        <div className="mb-2 text-sm font-medium text-stone-100">
          <AbbreviationText text={exercise.name} />
          <span className="ml-1 text-stone-400">({exercise.prescription}, each side)</span>
        </div>
        <div className="flex gap-4">
          <label className="flex items-center gap-2 text-sm text-stone-300">
            <input
              type="checkbox"
              checked={Boolean(log.leftCompleted)}
              onChange={() => onToggle(index, 'left')}
              className="h-4 w-4 rounded border-stone-600 bg-stone-800 text-emerald-500"
            />
            Left
          </label>
          <label className="flex items-center gap-2 text-sm text-stone-300">
            <input
              type="checkbox"
              checked={Boolean(log.rightCompleted)}
              onChange={() => onToggle(index, 'right')}
              className="h-4 w-4 rounded border-stone-600 bg-stone-800 text-emerald-500"
            />
            Right
          </label>
        </div>
      </div>
    )
  }

  return (
    <label className="flex cursor-pointer items-start gap-3 rounded-lg border border-stone-700 bg-stone-900/40 p-3 hover:bg-stone-800/60">
      <input
        type="checkbox"
        checked={log.completed}
        onChange={() => onToggle(index)}
        className="mt-0.5 h-4 w-4 rounded border-stone-600 bg-stone-800 text-emerald-500"
      />
      <span className="text-sm text-stone-200">
        <AbbreviationText text={exercise.name} />
        <span className="ml-1 text-stone-400">({exercise.prescription})</span>
      </span>
    </label>
  )
}
