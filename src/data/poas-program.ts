import type {
  DayPlan,
  Exercise,
  Program,
  Session,
  WeekPlan,
} from '../types'

function ex(name: string, prescription: string, perSide = false): Exercise {
  return { name, prescription, ...(perSide ? { perSide: true } : {}) }
}

function sid(week: number, day: number, slot: string): string {
  return `w${week}-d${day}-${slot}`
}

function restDay(week: number): DayPlan {
  return {
    dayNumber: 7,
    label: 'Rest Day',
    sessions: [
      {
        id: sid(week, 7, 'rest'),
        type: 'rest',
        title: 'Rest Day',
      },
    ],
  }
}

function mainCircuit(week: number, day: number, rounds: number, slot = 'circuit-main'): Session {
  return {
    id: sid(week, day, slot),
    type: 'circuit',
    title: `Circuit, ${rounds} rounds`,
    rounds,
    exercises: [
      ex('Jump rope or line hops', '20'),
      ex('Sandbag front squats', '8'),
      ex('Pull-ups', '5'),
      ex('Sandbag OH press', '5'),
      ex('Lateral lunges', '5'),
      ex('Farmer\'s carry', '20 yard'),
      ex('Sandbag RDL', '8'),
      ex('Sandbag get-ups', '3'),
    ],
  }
}

function week4Day1Circuit(week: number): Session {
  return {
    id: sid(week, 1, 'circuit-main'),
    type: 'circuit',
    title: 'Circuit, 6 rounds',
    rounds: 6,
    exercises: [
      ex('Jump rope or line hops', '100'),
      ex('Sandbag front squats', '35'),
      ex('Pull-ups', '20'),
      ex('Sandbag OH press', '20'),
      ex('Lateral lunges', '20'),
      ex('Farmer\'s carry', '20 yard'),
      ex('Sandbag RDL', '25'),
      ex('Sandbag get-ups', '10'),
    ],
  }
}

function isoCircuit(
  week: number,
  day: number,
  rounds: number,
  advanced = false,
  slot = 'circuit-iso',
): Session {
  if (advanced) {
    return {
      id: sid(week, day, slot),
      type: 'circuit',
      title: `Circuit, ${rounds} rounds`,
      rounds,
      exercises: [
        ex('SL lateral line hops', '12', true),
        ex('Ruck RFE split squat', '8', true),
        ex('ISO pull-up hold', '12 sec'),
        ex('ISO ruck push-up', '15 sec'),
        ex('Wall sit', '45 sec'),
        ex('SA OH carry', '25 yard', true),
        ex('SL RDL ISO hold', '15 sec', true),
        ex('Side plank with knee raise', '20 sec', true),
      ],
    }
  }
  return {
    id: sid(week, day, slot),
    type: 'circuit',
    title: `Circuit, ${rounds} rounds`,
    rounds,
    exercises: [
      ex('SL lateral line hops', '10', true),
      ex('Ruck split squat', '8', true),
      ex('ISO chin-up hold', '10 sec'),
      ex('ISO deficit push-up', '12 sec'),
      ex('Wall sit', '30 sec'),
      ex('SA OH carry', '20 yard', true),
      ex('SL RDL ISO hold', '12 sec', true),
      ex('Side plank', '20 sec', true),
    ],
  }
}

function eccCircuit(week: number, day: number, rounds: number, slot = 'circuit-ecc'): Session {
  return {
    id: sid(week, day, slot),
    type: 'circuit',
    title: `Circuit, ${rounds} rounds`,
    rounds,
    exercises: [
      ex('Jumping jacks', '20'),
      ex('ECC ruck squats', '6'),
      ex('ECC pull-ups', '5'),
      ex('Step-ups', '6', true),
      ex('ECC push-ups', '6'),
      ex('SL glute bridge', '8', true),
      ex('Sandbag shoulder carry', '20 yard', true),
      ex('Bear crawl', '20 yard'),
    ],
  }
}

function week4Day6TotalCircuit(week: number): Session {
  return {
    id: sid(week, 6, 'circuit-ecc'),
    type: 'circuit',
    title: 'Circuit, total reps',
    totalReps: true,
    exercises: [
      ex('Jumping jacks', '100'),
      ex('ECC ruck squats', '25'),
      ex('ECC pull-ups', '15'),
      ex('Step-ups', '20', true),
      ex('ECC push-ups', '15'),
      ex('SL glute bridge', '20', true),
      ex('Sandbag shoulder carry', '20 yard', true),
      ex('Bear crawl', '50 yard'),
    ],
  }
}

function amrapMainCircuit(
  week: number,
  day: number,
  minutes: number,
  slot = 'circuit-amrap',
): Session {
  return {
    id: sid(week, day, slot),
    type: 'circuit',
    title: `Circuit, ${minutes} minutes AMRAP`,
    amrapMinutes: minutes,
    exercises: [
      ex('Jump rope or line hops', '25'),
      ex('1.5 Sandbag front squats', '8'),
      ex('Alternating grip pull-ups', '3', true),
      ex('1.5 Sandbag OH press', '5'),
      ex('Alternating cross behind lunges', '5', true),
      ex('SA Farmer\'s carry', '20 yard'),
      ex('Sandbag good morning', '8'),
      ex('Sandbag get-ups', '3'),
    ],
  }
}

function amrapEccCircuit(
  week: number,
  day: number,
  minutes: number,
  bwdBearCrawl = false,
  slot = 'circuit-amrap-ecc',
): Session {
  return {
    id: sid(week, day, slot),
    type: 'circuit',
    title: `Circuit, ${minutes} minutes AMRAP`,
    amrapMinutes: minutes,
    exercises: [
      ex('Cross jacks', '20'),
      ex('ECC ruck squats', '8'),
      ex('ECC chin-ups', '5'),
      ex('Lateral step-ups', '6', true),
      ex('ECC CG push-ups', '6'),
      ex('Glute bridge walk out', '8', true),
      ex('Sandbag Zercher carry', '20 yard'),
      ex(bwdBearCrawl ? 'BWD bear crawl' : 'Bear crawl', '20 yard'),
    ],
  }
}

function easyRun(
  week: number,
  day: number,
  miles: number,
  hrZones: string,
): Session {
  const distance = miles === 1 ? '1 mile' : `${miles} miles`
  return {
    id: sid(week, day, 'easy-run'),
    type: 'easy_run',
    title: 'Easy Run',
    metadata: { distance, hrZones },
    exercises: [ex('Easy Run', `${distance}, HR zones ${hrZones}`)],
  }
}

function intervalRun(
  week: number,
  day: number,
  intervals: string[],
  warmupMile = true,
): Session {
  return {
    id: sid(week, day, 'interval-run'),
    type: 'interval_run',
    title: 'Interval Run',
    metadata: {
      intervals,
      workRest: '1:3',
      pace: 'Slightly faster than 2 mile run pace',
      notes: warmupMile
        ? ['Run 1 mile easy before intervals']
        : undefined,
    },
    exercises: [
      ...(warmupMile ? [ex('Easy pace warmup', '1 mile')] : []),
      ...intervals.map((i) => ex('Interval', i)),
    ],
  }
}

function calisthenicsTimed(
  week: number,
  day: number,
  rounds: number,
  seconds: number,
  plankName = 'Plank',
): Session {
  return {
    id: sid(week, day, 'calisthenics'),
    type: 'calisthenics',
    title: `Calisthenics, ${rounds} rounds`,
    rounds,
    exercises: [
      ex('Hand-release push-ups', `${seconds} sec`),
      ex(plankName, `${seconds} sec`),
      ex('Alternating forward-lunge', `${seconds} sec`),
    ],
  }
}

function calisthenicsSquatVupBird(
  week: number,
  day: number,
  squats: number,
  vups: number,
  birddog: number,
): Session {
  return {
    id: sid(week, day, 'calisthenics'),
    type: 'calisthenics',
    title: 'Calisthenics',
    totalReps: true,
    exercises: [
      ex('BW squats', `${squats}`),
      ex('V-ups', `${vups}`),
      ex('Bird dog', `${birddog}`, true),
    ],
  }
}

function calisthenicsLungeDeadbugSuper(
  week: number,
  day: number,
  lunges: number,
  deadbug: number,
  superman: number,
): Session {
  return {
    id: sid(week, day, 'calisthenics'),
    type: 'calisthenics',
    title: 'Calisthenics',
    totalReps: true,
    exercises: [
      ex('Walking lunges', `${lunges} yard`),
      ex('Dead bug', `${deadbug}`, true),
      ex('Superman', `${superman}`),
    ],
  }
}

function ruck(
  week: number,
  day: number,
  miles: number,
  weightLb: number,
): Session {
  const distance = miles === 1 ? '1 mile' : `${miles} miles`
  return {
    id: sid(week, day, 'ruck'),
    type: 'ruck',
    title: 'Ruck',
    metadata: {
      distance,
      weight: `${weightLb} lb`,
      paceTarget: 'Less than 15 min/mile (dry, no liquid)',
    },
    exercises: [
      ex('Ruck march', `${distance} @ ${weightLb} lb dry`),
    ],
  }
}

function buildWeek1(): WeekPlan {
  const w = 1
  return {
    weekNumber: w,
    days: [
      {
        dayNumber: 1,
        label: 'Day 1',
        sessions: [mainCircuit(w, 1, 4), easyRun(w, 1, 1, '2-3')],
      },
      {
        dayNumber: 2,
        label: 'Day 2',
        sessions: [intervalRun(w, 2, ['5x400m'])],
      },
      {
        dayNumber: 3,
        label: 'Day 3',
        sessions: [
          calisthenicsTimed(w, 3, 3, 30),
          isoCircuit(w, 3, 4),
          easyRun(w, 3, 2, '2-3'),
        ],
      },
      {
        dayNumber: 4,
        label: 'Day 4',
        sessions: [easyRun(w, 4, 4, '2')],
      },
      {
        dayNumber: 5,
        label: 'Day 5',
        sessions: [calisthenicsSquatVupBird(w, 5, 100, 100, 50)],
      },
      {
        dayNumber: 6,
        label: 'Day 6',
        sessions: [
          eccCircuit(w, 6, 4),
          easyRun(w, 6, 1, '2-3'),
          ruck(w, 6, 4, 30),
        ],
      },
      restDay(w),
    ],
  }
}

function buildWeek2(): WeekPlan {
  const w = 2
  return {
    weekNumber: w,
    days: [
      {
        dayNumber: 1,
        label: 'Day 1',
        sessions: [mainCircuit(w, 1, 5), easyRun(w, 1, 1, '2-3')],
      },
      {
        dayNumber: 2,
        label: 'Day 2',
        sessions: [intervalRun(w, 2, ['6x400m'])],
      },
      {
        dayNumber: 3,
        label: 'Day 3',
        sessions: [
          calisthenicsTimed(w, 3, 3, 45),
          isoCircuit(w, 3, 5),
          easyRun(w, 3, 2, '2-3'),
        ],
      },
      {
        dayNumber: 4,
        label: 'Day 4',
        sessions: [easyRun(w, 4, 5, '2')],
      },
      {
        dayNumber: 5,
        label: 'Day 5',
        sessions: [calisthenicsSquatVupBird(w, 5, 125, 125, 75)],
      },
      {
        dayNumber: 6,
        label: 'Day 6',
        sessions: [
          eccCircuit(w, 6, 4),
          easyRun(w, 6, 1, '2-3'),
          ruck(w, 6, 5, 30),
        ],
      },
      restDay(w),
    ],
  }
}

function buildWeek3(): WeekPlan {
  const w = 3
  return {
    weekNumber: w,
    days: [
      {
        dayNumber: 1,
        label: 'Day 1',
        sessions: [mainCircuit(w, 1, 6), easyRun(w, 1, 2, '2-3')],
      },
      {
        dayNumber: 2,
        label: 'Day 2',
        sessions: [intervalRun(w, 2, ['2x800m', '4x400m'])],
      },
      {
        dayNumber: 3,
        label: 'Day 3',
        sessions: [
          calisthenicsTimed(w, 3, 3, 60),
          isoCircuit(w, 3, 6),
          easyRun(w, 3, 2, '2-3'),
        ],
      },
      {
        dayNumber: 4,
        label: 'Day 4',
        sessions: [easyRun(w, 4, 6, '2')],
      },
      {
        dayNumber: 5,
        label: 'Day 5',
        sessions: [calisthenicsSquatVupBird(w, 5, 150, 150, 100)],
      },
      {
        dayNumber: 6,
        label: 'Day 6',
        sessions: [
          eccCircuit(w, 6, 6),
          easyRun(w, 6, 2, '2-3'),
          ruck(w, 6, 5, 30),
        ],
      },
      restDay(w),
    ],
  }
}

function buildWeek4(): WeekPlan {
  const w = 4
  return {
    weekNumber: w,
    days: [
      {
        dayNumber: 1,
        label: 'Day 1',
        sessions: [week4Day1Circuit(w), easyRun(w, 1, 1, '2-3')],
      },
      {
        dayNumber: 2,
        label: 'Day 2',
        sessions: [intervalRun(w, 2, ['3x800m'])],
      },
      {
        dayNumber: 3,
        label: 'Day 3',
        sessions: [
          calisthenicsTimed(w, 3, 3, 60),
          isoCircuit(w, 3, 2),
          easyRun(w, 3, 1, '2-3'),
        ],
      },
      {
        dayNumber: 4,
        label: 'Day 4',
        sessions: [easyRun(w, 4, 5, '2')],
      },
      {
        dayNumber: 5,
        label: 'Day 5',
        sessions: [calisthenicsSquatVupBird(w, 5, 50, 50, 50)],
      },
      {
        dayNumber: 6,
        label: 'Day 6',
        sessions: [
          week4Day6TotalCircuit(w),
          easyRun(w, 6, 1, '2-3'),
          ruck(w, 6, 5, 35),
        ],
      },
      restDay(w),
    ],
  }
}

function buildWeek5(): WeekPlan {
  const w = 5
  return {
    weekNumber: w,
    days: [
      {
        dayNumber: 1,
        label: 'Day 1',
        sessions: [amrapMainCircuit(w, 1, 25), easyRun(w, 1, 1, '2-3')],
      },
      {
        dayNumber: 2,
        label: 'Day 2',
        sessions: [intervalRun(w, 2, ['2x800m', '4x800m'])],
      },
      {
        dayNumber: 3,
        label: 'Day 3',
        sessions: [
          calisthenicsTimed(w, 3, 3, 45),
          isoCircuit(w, 3, 5, true),
          easyRun(w, 3, 2, '2-3'),
        ],
      },
      {
        dayNumber: 4,
        label: 'Day 4',
        sessions: [easyRun(w, 4, 7, '2')],
      },
      {
        dayNumber: 5,
        label: 'Day 5',
        sessions: [calisthenicsLungeDeadbugSuper(w, 5, 50, 50, 50)],
      },
      {
        dayNumber: 6,
        label: 'Day 6',
        sessions: [
          amrapEccCircuit(w, 6, 25),
          easyRun(w, 6, 1, '2-3'),
          ruck(w, 6, 6, 35),
        ],
      },
      restDay(w),
    ],
  }
}

function buildWeek6(): WeekPlan {
  const w = 6
  return {
    weekNumber: w,
    days: [
      {
        dayNumber: 1,
        label: 'Day 1',
        sessions: [amrapMainCircuit(w, 1, 30), easyRun(w, 1, 2, '2-3')],
      },
      {
        dayNumber: 2,
        label: 'Day 2',
        sessions: [intervalRun(w, 2, ['2x800m', '5x800m'])],
      },
      {
        dayNumber: 3,
        label: 'Day 3',
        sessions: [
          calisthenicsTimed(w, 3, 3, 60, 'Spiderman plank'),
          isoCircuit(w, 3, 6, true),
          easyRun(w, 3, 2, '2-3'),
        ],
      },
      {
        dayNumber: 4,
        label: 'Day 4',
        sessions: [easyRun(w, 4, 8, '2')],
      },
      {
        dayNumber: 5,
        label: 'Day 5',
        sessions: [calisthenicsLungeDeadbugSuper(w, 5, 75, 75, 75)],
      },
      {
        dayNumber: 6,
        label: 'Day 6',
        sessions: [
          amrapEccCircuit(w, 6, 30, true),
          easyRun(w, 6, 1, '2-3'),
          ruck(w, 6, 7, 35),
        ],
      },
      restDay(w),
    ],
  }
}

function buildWeek7(): WeekPlan {
  const w = 7
  return {
    weekNumber: w,
    days: [
      {
        dayNumber: 1,
        label: 'Day 1',
        sessions: [amrapMainCircuit(w, 1, 35), easyRun(w, 1, 2, '2-3')],
      },
      {
        dayNumber: 2,
        label: 'Day 2',
        sessions: [intervalRun(w, 2, ['3x1600m'])],
      },
      {
        dayNumber: 3,
        label: 'Day 3',
        sessions: [
          calisthenicsTimed(w, 3, 3, 60, 'Spiderman plank'),
          isoCircuit(w, 3, 7, true),
          easyRun(w, 3, 2, '2-3'),
        ],
      },
      {
        dayNumber: 4,
        label: 'Day 4',
        sessions: [easyRun(w, 4, 9, '2')],
      },
      {
        dayNumber: 5,
        label: 'Day 5',
        sessions: [calisthenicsLungeDeadbugSuper(w, 5, 100, 100, 100)],
      },
      {
        dayNumber: 6,
        label: 'Day 6',
        sessions: [
          amrapEccCircuit(w, 6, 35, true),
          easyRun(w, 6, 2, '2-3'),
          ruck(w, 6, 7, 40),
        ],
      },
      restDay(w),
    ],
  }
}

function buildWeek8(): WeekPlan {
  const w = 8
  return {
    weekNumber: w,
    days: [
      {
        dayNumber: 1,
        label: 'Day 1',
        sessions: [amrapMainCircuit(w, 1, 20), easyRun(w, 1, 1, '2-3')],
      },
      {
        dayNumber: 2,
        label: 'Day 2',
        sessions: [intervalRun(w, 2, ['2x400m', '1x800m', '1x1600m'])],
      },
      {
        dayNumber: 3,
        label: 'Day 3',
        sessions: [
          calisthenicsTimed(w, 3, 3, 30, 'Spiderman plank'),
          isoCircuit(w, 3, 2, true),
          easyRun(w, 3, 1, '2-3'),
        ],
      },
      {
        dayNumber: 4,
        label: 'Day 4',
        sessions: [easyRun(w, 4, 7, '2')],
      },
      {
        dayNumber: 5,
        label: 'Day 5',
        sessions: [calisthenicsLungeDeadbugSuper(w, 5, 40, 40, 40)],
      },
      {
        dayNumber: 6,
        label: 'Day 6',
        sessions: [
          amrapEccCircuit(w, 6, 15, true),
          easyRun(w, 6, 1, '2-3'),
          ruck(w, 6, 5, 35),
        ],
      },
      restDay(w),
    ],
  }
}

export const poasProgram: Program = {
  id: 'poas-8-week',
  name: 'POAS 8-Week Preparation Plan',
  totalWeeks: 8,
  weeks: [
    buildWeek1(),
    buildWeek2(),
    buildWeek3(),
    buildWeek4(),
    buildWeek5(),
    buildWeek6(),
    buildWeek7(),
    buildWeek8(),
  ],
}

export function getWeek(weekNumber: number): WeekPlan | undefined {
  return poasProgram.weeks.find((w) => w.weekNumber === weekNumber)
}

export function getDay(
  weekNumber: number,
  dayNumber: number,
): DayPlan | undefined {
  return getWeek(weekNumber)?.days.find((d) => d.dayNumber === dayNumber)
}

export function getSession(
  weekNumber: number,
  dayNumber: number,
  sessionId: string,
): Session | undefined {
  const day = getDay(weekNumber, dayNumber)
  return day?.sessions.find((s) => s.id === sessionId)
}
