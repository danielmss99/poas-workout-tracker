import type { WarmupTemplate } from '../types'

export const runningWarmup: WarmupTemplate = {
  category: 'running',
  warmup: [
    { id: 'rw-1', label: 'Strides', prescription: '10 yards x 2' },
    { id: 'rw-2', label: 'Knee hug', prescription: '5 ea' },
    { id: 'rw-3', label: 'Quadpull', prescription: '5 ea' },
    { id: 'rw-4', label: 'Lateral Jacks', prescription: '10 yards x 2' },
    { id: 'rw-5', label: 'Hip Cradle', prescription: '5 ea' },
    { id: 'rw-6', label: 'Toe Grabs', prescription: '5 ea' },
    { id: 'rw-7', label: 'A-Skips', prescription: '10 yards' },
    { id: 'rw-8', label: 'Back Pedals', prescription: '10 yards' },
    { id: 'rw-9', label: 'Lateral Squats', prescription: '5 ea' },
    { id: 'rw-10', label: 'Split Squats', prescription: '5 ea' },
    { id: 'rw-11', label: 'High Knee Run', prescription: '10 yards' },
    { id: 'rw-12', label: 'Back Pedals', prescription: '10 yards' },
    { id: 'rw-13', label: 'Hamstring Kicks', prescription: '10 yards' },
    { id: 'rw-14', label: 'Back Pedals', prescription: '10 yards' },
    { id: 'rw-15', label: 'Pogo to Snapdown', prescription: '5' },
  ],
  cooldown: [
    { id: 'rc-1', label: '3-way toe walk', prescription: '10 yards' },
    { id: 'rc-2', label: '3-way heel walk', prescription: '10 yards' },
    { id: 'rc-3', label: 'Inchworm', prescription: '5' },
    { id: 'rc-4', label: 'Toe grabs', prescription: '5 ea' },
    { id: 'rc-5', label: 'Hip cradles', prescription: '5 ea' },
    { id: 'rc-6', label: 'Quadpulls', prescription: '5 ea' },
    { id: 'rc-7', label: 'Lateral lunge', prescription: '5 ea' },
  ],
}

export const liftWarmup: WarmupTemplate = {
  category: 'lift',
  warmup: [
    { id: 'lw-1', label: 'Jumping Jacks', prescription: '15' },
    { id: 'lw-2', label: 'Forward lunges with reach', prescription: '5 ea' },
    { id: 'lw-3', label: 'Leg cradle to lateral lunges', prescription: '5 ea' },
    { id: 'lw-4', label: 'Quad pull to SL RDLs', prescription: '5 ea' },
    { id: 'lw-5', label: 'BW squats', prescription: '8' },
    { id: 'lw-6', label: 'BW Good Mornings', prescription: '8' },
    { id: 'lw-7', label: 'Plank reach outs', prescription: '6 ea' },
    { id: 'lw-8', label: 'Palm lunges with rotation', prescription: '5 ea' },
    { id: 'lw-9', label: 'Down dogs with ankle mob', prescription: '6' },
    { id: 'lw-10', label: 'Bird dog', prescription: '6' },
    { id: 'lw-11', label: 'Small pogo', prescription: '6' },
    { id: 'lw-12', label: 'Big pogo', prescription: '6' },
  ],
  cooldown: [
    { id: 'lc-1', label: 'Calf/Shin foam roll', prescription: '30 seconds ea' },
    { id: 'lc-2', label: 'Hamstring foam roll', prescription: '30 seconds ea' },
    { id: 'lc-3', label: 'Glute foam roll', prescription: '30 seconds ea' },
    { id: 'lc-4', label: 'Quads foam roll', prescription: '30 seconds ea' },
    { id: 'lc-5', label: 'Groin foam roll', prescription: '30 seconds ea' },
    { id: 'lc-6', label: 'Hip flexor foam roll', prescription: '30 seconds ea' },
    { id: 'lc-7', label: 'Lower back foam roll', prescription: '30 seconds ea' },
    { id: 'lc-8', label: 'Upper back foam roll', prescription: '30 seconds ea' },
    { id: 'lc-9', label: 'Lats foam roll', prescription: '30 seconds ea' },
  ],
}

export function getWarmupForSessionType(
  type: 'circuit' | 'easy_run' | 'interval_run' | 'calisthenics' | 'ruck' | 'rest',
): WarmupTemplate | null {
  if (type === 'rest') return null
  if (type === 'easy_run' || type === 'interval_run' || type === 'ruck') {
    return runningWarmup
  }
  return liftWarmup
}
