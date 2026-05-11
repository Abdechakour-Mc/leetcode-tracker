import {
  createContext,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react'
import { createDefaultData } from '../data/defaultData.js'
import {
  createTokenClient,
  fetchUserEmail,
  loadGoogleScript,
  requestAccessToken,
} from '../lib/googleAuth.js'
import {
  createSaveFile,
  deleteSaveFile,
  findSaveFile,
  readSaveFile,
  updateSaveFile,
} from '../lib/googleDrive.js'
import {
  readLocalCache,
  readStoredFileId,
  writeLocalCache,
  writeStoredFileId,
} from '../lib/storage.js'
import { normalizeWeeklyPlan } from '../lib/schedule.js'
import { applyThemePreference } from '../lib/theme.js'
import { validateAppData } from '../lib/validators.js'

const DEBOUNCE_MS = 850

export const AppDataContext = createContext(null)

function mergeWithDefaults(raw) {
  const base = createDefaultData()
  const settings = { ...base.settings, ...(raw.settings || {}) }
  settings.weeklyPlan = normalizeWeeklyPlan(settings.weeklyPlan)
  if (!settings.theme) settings.theme = 'system'
  return {
    ...base,
    ...raw,
    settings,
    problems: Array.isArray(raw.problems) ? raw.problems : [],
    patterns: Array.isArray(raw.patterns) ? raw.patterns : [],
    sessions: Array.isArray(raw.sessions) ? raw.sessions : [],
  }
}

export function AppDataProvider({ children }) {
  const clientId = import.meta.env.VITE_GOOGLE_CLIENT_ID || ''

  const [data, setData] = useState(() => {
    const cached = readLocalCache()
    if (cached) {
      const v = validateAppData(cached)
      if (v.ok) return mergeWithDefaults(v.data)
    }
    return createDefaultData()
  })

  const [accessToken, setAccessToken] = useState(null)
  const [userEmail, setUserEmail] = useState(null)
  const [fileId, setFileId] = useState(() => readStoredFileId())
  const [syncStatus, setSyncStatus] = useState('idle')
  const [syncMessage, setSyncMessage] = useState('')
  const [lastDriveUpdatedAt, setLastDriveUpdatedAt] = useState(null)
  const [bootstrapped, setBootstrapped] = useState(false)

  const tokenClientRef = useRef(null)
  const saveTimerRef = useRef(null)
  const dataRef = useRef(data)
  const accessTokenRef = useRef(null)
  const fileIdRef = useRef(fileId)

  useEffect(() => {
    dataRef.current = data
  }, [data])

  useEffect(() => {
    applyThemePreference(data.settings?.theme || 'system')
    if (typeof window === 'undefined') return undefined
    const media = window.matchMedia('(prefers-color-scheme: dark)')
    const onChange = () => applyThemePreference(data.settings?.theme || 'system')
    media.addEventListener('change', onChange)
    return () => media.removeEventListener('change', onChange)
  }, [data.settings?.theme])

  useEffect(() => {
    accessTokenRef.current = accessToken
  }, [accessToken])

  useEffect(() => {
    fileIdRef.current = fileId
  }, [fileId])

  const persistCache = useCallback((next) => {
    writeLocalCache(next)
  }, [])

  const saveToDrive = useCallback(
    async (payload) => {
      if (!accessToken) {
        setSyncStatus('auth')
        setSyncMessage('Google sign-in required')
        return
      }
      if (!navigator.onLine) {
        setSyncStatus('offline')
        setSyncMessage('Offline — changes cached locally')
        persistCache(payload)
        return
      }
      let id = fileIdRef.current
      setSyncStatus('saving')
      setSyncMessage('Saving…')
      try {
        if (!id) {
          const found = await findSaveFile(accessToken)
          if (found?.id) id = found.id
        }
        if (!id) {
          const created = await createSaveFile(accessToken, payload)
          id = created.id
          setFileId(id)
          writeStoredFileId(id)
        } else {
          await updateSaveFile(accessToken, id, payload)
        }
        persistCache(payload)
        setLastDriveUpdatedAt(payload.lastUpdatedAt)
        setSyncStatus('saved')
        setSyncMessage('Saved')
      } catch (e) {
        console.error(e)
        setSyncStatus('error')
        setSyncMessage(e.message || 'Save failed')
        persistCache(payload)
      }
    },
    [accessToken, persistCache],
  )

  const updateData = useCallback(
    (updater) => {
      setData((prev) => {
        let next
        if (typeof updater === 'function') {
          const clone = structuredClone(prev)
          const result = updater(clone)
          next = result ?? clone
        } else {
          next = { ...prev, ...updater }
        }
        const stamped = { ...next, lastUpdatedAt: new Date().toISOString() }
        dataRef.current = stamped
        persistCache(stamped)
        if (stamped.settings?.autoSave && accessToken) {
          if (saveTimerRef.current) clearTimeout(saveTimerRef.current)
          saveTimerRef.current = setTimeout(() => {
            saveToDrive(dataRef.current)
          }, DEBOUNCE_MS)
        }
        return stamped
      })
    },
    [accessToken, persistCache, saveToDrive],
  )

  const saveNow = useCallback(async () => {
    if (saveTimerRef.current) {
      clearTimeout(saveTimerRef.current)
      saveTimerRef.current = null
    }
    await saveToDrive(dataRef.current)
  }, [saveToDrive])

  const bootstrapDrive = useCallback(
    async (token) => {
      setSyncStatus('saving')
      setSyncMessage('Loading from Drive…')
      try {
        const found = await findSaveFile(token)
        let id = found?.id ?? null

        if (id) {
          const remote = await readSaveFile(token, id)
          const v = validateAppData(remote)
          if (!v.ok) {
            setSyncStatus('error')
            setSyncMessage(`Invalid Drive file: ${v.errors[0]}`)
            return
          }
          const merged = mergeWithDefaults(v.data)
          dataRef.current = merged
          setData(merged)
          persistCache(merged)
          setFileId(id)
          writeStoredFileId(id)
          setLastDriveUpdatedAt(merged.lastUpdatedAt)
        } else {
          const fresh = createDefaultData()
          const created = await createSaveFile(token, fresh)
          id = created.id
          setFileId(id)
          writeStoredFileId(id)
          dataRef.current = fresh
          setData(fresh)
          persistCache(fresh)
          setLastDriveUpdatedAt(fresh.lastUpdatedAt)
        }
        setSyncStatus('saved')
        setSyncMessage('Saved')
      } catch (e) {
        console.error(e)
        setSyncStatus('error')
        setSyncMessage(e.message || 'Could not load Drive data')
      } finally {
        setBootstrapped(true)
      }
    },
    [persistCache],
  )

  const signIn = useCallback(async () => {
    if (!clientId) {
      setSyncMessage('Missing VITE_GOOGLE_CLIENT_ID')
      setSyncStatus('error')
      return
    }
    await loadGoogleScript()
    return new Promise((resolve) => {
      const tc = createTokenClient(clientId, async (token, err) => {
        if (!token) {
          setSyncMessage(err?.error_description || 'Sign-in cancelled')
          setSyncStatus('error')
          resolve(false)
          return
        }
        setAccessToken(token)
        const email = await fetchUserEmail(token)
        setUserEmail(email)
        await bootstrapDrive(token)
        resolve(true)
      })
      tokenClientRef.current = tc
      requestAccessToken(tc, { prompt: 'consent' })
    })
  }, [bootstrapDrive, clientId])

  const signOut = useCallback(() => {
    const t = accessTokenRef.current
    setAccessToken(null)
    setUserEmail(null)
    setBootstrapped(false)
    setFileId(null)
    writeStoredFileId(null)
    setSyncStatus('idle')
    setSyncMessage('')
    if (window.google?.accounts?.oauth2 && t) {
      window.google.accounts.oauth2.revoke(t, () => {})
    }
  }, [])

  const reloadFromDrive = useCallback(async () => {
    if (!accessToken) return
    setBootstrapped(false)
    await bootstrapDrive(accessToken)
  }, [accessToken, bootstrapDrive])

  const replaceDataValidated = useCallback(
    (raw) => {
      const v = validateAppData(raw)
      if (!v.ok) return { ok: false, errors: v.errors }
      const merged = {
        ...mergeWithDefaults(v.data),
        lastUpdatedAt: new Date().toISOString(),
      }
      dataRef.current = merged
      setData(merged)
      persistCache(merged)
      saveToDrive(merged)
      return { ok: true, errors: [] }
    },
    [persistCache, saveToDrive],
  )

  const resetLocal = useCallback(() => {
    const fresh = createDefaultData()
    setData(fresh)
    persistCache(fresh)
    writeStoredFileId(null)
    setFileId(null)
    setLastDriveUpdatedAt(null)
  }, [persistCache])

  const deleteRemoteFile = useCallback(async () => {
    if (!accessToken || !fileId) return { ok: false, error: 'Nothing to delete' }
    try {
      await deleteSaveFile(accessToken, fileId)
      writeStoredFileId(null)
      setFileId(null)
      resetLocal()
      return { ok: true }
    } catch (e) {
      return { ok: false, error: e.message }
    }
  }, [accessToken, fileId, resetLocal])

  useEffect(() => {
    return () => {
      if (saveTimerRef.current) clearTimeout(saveTimerRef.current)
    }
  }, [])

  const value = useMemo(
    () => ({
      clientId,
      data,
      setData,
      updateData,
      accessToken,
      userEmail,
      fileId,
      syncStatus,
      syncMessage,
      lastDriveUpdatedAt,
      bootstrapped,
      signIn,
      signOut,
      saveNow,
      reloadFromDrive,
      replaceDataValidated,
      resetLocal,
      deleteRemoteFile,
    }),
    [
      clientId,
      data,
      updateData,
      accessToken,
      userEmail,
      fileId,
      syncStatus,
      syncMessage,
      lastDriveUpdatedAt,
      bootstrapped,
      signIn,
      signOut,
      saveNow,
      reloadFromDrive,
      replaceDataValidated,
      resetLocal,
      deleteRemoteFile,
    ],
  )

  return (
    <AppDataContext.Provider value={value}>{children}</AppDataContext.Provider>
  )
}
