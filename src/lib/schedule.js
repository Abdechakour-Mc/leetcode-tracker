import { DEFAULT_WEEKLY_PLAN } from '../data/defaultData.js'

export const SCHEDULE_OPTIONS = [
  {
    value: 'day-a',
    label: 'Day A',
    hint: 'Pick and solve a new problem.',
    path: '/day-a',
  },
  {
    value: 'day-b',
    label: 'Day B',
    hint: 'Redo older problems from memory.',
    path: '/day-b',
  },
  {
    value: 'weekend',
    label: 'Weekend Pattern',
    hint: 'Learn and record a new pattern.',
    path: '/weekend',
  },
  {
    value: 'patterns',
    label: 'Weekend / Review',
    hint: 'Patterns or light review.',
    path: '/patterns',
  },
]

const OPTION_BY_VALUE = Object.fromEntries(SCHEDULE_OPTIONS.map((o) => [o.value, o]))

export const WEEKDAY_LABELS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']

export function normalizeWeeklyPlan(plan) {
  const base = [...DEFAULT_WEEKLY_PLAN]
  if (!Array.isArray(plan) || plan.length !== 7) return base
  return plan.map((value, index) =>
    OPTION_BY_VALUE[value] ? value : base[index],
  )
}

export function getSuggestedMode(todayYmd, weeklyPlan) {
  const dow = new Date(`${todayYmd}T12:00:00`).getDay()
  const normalized = normalizeWeeklyPlan(weeklyPlan)
  const value = normalized[dow]
  return OPTION_BY_VALUE[value] || OPTION_BY_VALUE[DEFAULT_WEEKLY_PLAN[dow]]
}
