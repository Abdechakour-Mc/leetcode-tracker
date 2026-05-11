export const FILE_NAME = 'leetcode-tracker-data.json'
export const MIME_TYPE = 'application/json'
export const APP_DATA_SPACE = 'appDataFolder'

const DRIVE_FILES = 'https://www.googleapis.com/drive/v3/files'
const UPLOAD_BASE = 'https://www.googleapis.com/upload/drive/v3/files'

function authHeaders(token) {
  return { Authorization: `Bearer ${token}` }
}

export async function findSaveFile(token) {
  const q = encodeURIComponent(
    `name='${FILE_NAME}' and '${APP_DATA_SPACE}' in parents and trashed=false`,
  )
  const url = `${DRIVE_FILES}?q=${q}&spaces=${APP_DATA_SPACE}&fields=files(id,name,modifiedTime)`
  const res = await fetch(url, { headers: authHeaders(token) })
  if (!res.ok) {
    const text = await res.text()
    throw new Error(`findSaveFile failed: ${res.status} ${text}`)
  }
  const data = await res.json()
  return data.files?.[0] ?? null
}

export async function createSaveFile(token, jsonObject) {
  const boundary = 'boundary_' + Math.random().toString(36).slice(2)
  const metadata = {
    name: FILE_NAME,
    parents: [APP_DATA_SPACE],
    mimeType: MIME_TYPE,
  }
  const body =
    `--${boundary}\r\n` +
    'Content-Type: application/json; charset=UTF-8\r\n\r\n' +
    JSON.stringify(metadata) +
    `\r\n--${boundary}\r\n` +
    'Content-Type: application/json; charset=UTF-8\r\n\r\n' +
    JSON.stringify(jsonObject, null, 2) +
    `\r\n--${boundary}--`

  const res = await fetch(`${UPLOAD_BASE}?uploadType=multipart`, {
    method: 'POST',
    headers: {
      ...authHeaders(token),
      'Content-Type': `multipart/related; boundary=${boundary}`,
    },
    body,
  })
  if (!res.ok) {
    const text = await res.text()
    throw new Error(`createSaveFile failed: ${res.status} ${text}`)
  }
  return res.json()
}

export async function readSaveFile(token, fileId) {
  const url = `${DRIVE_FILES}/${encodeURIComponent(fileId)}?alt=media`
  const res = await fetch(url, { headers: authHeaders(token) })
  if (!res.ok) {
    const text = await res.text()
    throw new Error(`readSaveFile failed: ${res.status} ${text}`)
  }
  return res.json()
}

export async function updateSaveFile(token, fileId, jsonObject) {
  const url = `${UPLOAD_BASE}/${encodeURIComponent(fileId)}?uploadType=media`
  const res = await fetch(url, {
    method: 'PATCH',
    headers: {
      ...authHeaders(token),
      'Content-Type': MIME_TYPE,
    },
    body: JSON.stringify(jsonObject, null, 2),
  })
  if (!res.ok) {
    const text = await res.text()
    throw new Error(`updateSaveFile failed: ${res.status} ${text}`)
  }
  return res.json()
}

export async function deleteSaveFile(token, fileId) {
  const url = `${DRIVE_FILES}/${encodeURIComponent(fileId)}`
  const res = await fetch(url, {
    method: 'DELETE',
    headers: authHeaders(token),
  })
  if (!res.ok && res.status !== 404) {
    const text = await res.text()
    throw new Error(`deleteSaveFile failed: ${res.status} ${text}`)
  }
}
