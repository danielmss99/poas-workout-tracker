import type { GlossaryEntry } from '../types'

export const glossary: GlossaryEntry[] = [
  { abbr: 'ACFT', definition: 'Army Combat Fitness Test' },
  { abbr: 'Alt', definition: 'Alternating or alternate' },
  { abbr: 'BW', definition: 'Bodyweight' },
  { abbr: 'BWD', definition: 'Backward' },
  { abbr: 'C/D', definition: 'Cool down' },
  { abbr: 'CG', definition: 'Close grip' },
  { abbr: 'EA', definition: 'Each' },
  { abbr: 'ECC', definition: 'Eccentric' },
  { abbr: 'FWD', definition: 'Forward' },
  { abbr: 'HPW', definition: 'Human Performance and Wellness' },
  { abbr: 'HR', definition: 'Heart rate' },
  { abbr: 'ISO', definition: 'Isometric; no movement or hold the position' },
  { abbr: 'OH', definition: 'Overhead' },
  { abbr: 'PFA', definition: 'Physical Fitness Assessment' },
  { abbr: 'POAS', definition: 'Psychological Operations Assessment and Selection' },
  { abbr: 'RDL', definition: 'Romanian dead lift' },
  { abbr: 'RFE', definition: 'Rear foot elevated' },
  { abbr: 'SA', definition: 'Single arm' },
  { abbr: 'SEC', definition: 'Seconds' },
  { abbr: 'SL', definition: 'Single leg' },
  { abbr: 'SOF', definition: 'Special operations forces' },
  { abbr: 'SORB', definition: 'Special Operations Recruiting Battalion' },
  { abbr: 'W/U', definition: 'Warm up' },
  { abbr: 'YD', definition: 'Yard' },
]

export const glossaryMap = new Map(glossary.map((entry) => [entry.abbr, entry.definition]))
