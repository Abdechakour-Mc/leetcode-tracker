export const DEFAULT_WEEKLY_PLAN = [
  'patterns',
  'day-a',
  'day-b',
  'day-a',
  'day-b',
  'day-a',
  'weekend',
]

export function createDefaultData() {
  const now = new Date().toISOString()
  return {
    version: 1,
    lastUpdatedAt: now,
    settings: {
      dayBPickCount: 2,
      timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
      reviewStrategy: 'least_reviewed_then_oldest',
      autoSave: true,
      theme: 'system',
      weeklyPlan: [...DEFAULT_WEEKLY_PLAN],
    },
    problems: [],
    patterns: [],
    sessions: [],
  }
}
