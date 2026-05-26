import type { ReactNode } from 'react'
import { glossaryMap } from '../data/glossary'

const ABBR_PATTERN = /\b([A-Z]{2,4})\b/g

interface AbbreviationTextProps {
  text: string
  className?: string
}

export function AbbreviationText({ text, className }: AbbreviationTextProps) {
  const parts: ReactNode[] = []
  let lastIndex = 0
  let match: RegExpExecArray | null

  const regex = new RegExp(ABBR_PATTERN.source, 'g')
  while ((match = regex.exec(text)) !== null) {
    const abbr = match[1]
    const definition = glossaryMap.get(abbr)
    const start = match.index

    if (start > lastIndex) {
      parts.push(text.slice(lastIndex, start))
    }

    if (definition) {
      parts.push(
        <abbr
          key={`${abbr}-${start}`}
          title={definition}
          className="cursor-help border-b border-dotted border-stone-500"
        >
          {abbr}
        </abbr>,
      )
    } else {
      parts.push(abbr)
    }

    lastIndex = start + abbr.length
  }

  if (lastIndex < text.length) {
    parts.push(text.slice(lastIndex))
  }

  return <span className={className}>{parts.length > 0 ? parts : text}</span>
}
