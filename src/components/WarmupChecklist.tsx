import type { ChecklistItem } from '../types'
import { AbbreviationText } from './AbbreviationText'

interface WarmupChecklistProps {
  title: string
  items: ChecklistItem[]
  checked: Record<string, boolean>
  onToggle: (id: string) => void
}

export function WarmupChecklist({
  title,
  items,
  checked,
  onToggle,
}: WarmupChecklistProps) {
  const completed = items.filter((item) => checked[item.id]).length

  return (
    <section className="rounded-xl border border-stone-700 bg-stone-900/60 p-4">
      <div className="mb-3 flex items-center justify-between">
        <h3 className="font-semibold text-stone-100">{title}</h3>
        <span className="text-sm text-stone-400">
          {completed}/{items.length}
        </span>
      </div>
      <ul className="space-y-2">
        {items.map((item) => (
          <li key={item.id}>
            <label className="flex cursor-pointer items-start gap-3 rounded-lg px-2 py-2 hover:bg-stone-800/60">
              <input
                type="checkbox"
                checked={Boolean(checked[item.id])}
                onChange={() => onToggle(item.id)}
                className="mt-1 h-4 w-4 rounded border-stone-600 bg-stone-800 text-emerald-500 focus:ring-emerald-500"
              />
              <span className="text-sm text-stone-200">
                <AbbreviationText text={item.label} />
                {item.prescription && (
                  <span className="ml-1 text-stone-400">({item.prescription})</span>
                )}
              </span>
            </label>
          </li>
        ))}
      </ul>
    </section>
  )
}
