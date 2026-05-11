export const CACHE_KEY = 'leetcode-tracker-cache'
export const FILE_ID_KEY = 'leetcode-tracker-drive-file-id'

export function readLocalCache() {
  try {
    const raw = localStorage.getItem(CACHE_KEY)
    if (!raw) return null
    return JSON.parse(raw)
  } catch {
    return null
  }
}

export function writeLocalCache(data) {
  try {
    localStorage.setItem(CACHE_KEY, JSON.stringify(data))
  } catch {
    /* quota or private mode */
  }
}

export function readStoredFileId() {
  return localStorage.getItem(FILE_ID_KEY)
}

export function writeStoredFileId(id) {
  if (id) localStorage.setItem(FILE_ID_KEY, id)
  else localStorage.removeItem(FILE_ID_KEY)
}

export function dayBSkipStorageKey(today) {
  return `leetcode-tracker-dayb-skip-${today}`
}

export function readDayBSkips(today) {
  try {
    const raw = sessionStorage.getItem(dayBSkipStorageKey(today))
    if (!raw) return []
    const arr = JSON.parse(raw)
    return Array.isArray(arr) ? arr : []
  } catch {
    return []
  }
}

export function writeDayBSkips(today, ids) {
  sessionStorage.setItem(dayBSkipStorageKey(today), JSON.stringify(ids))
}
