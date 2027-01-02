const SYNC_KEYS = [
  'kototoeic_progress_v1',
  'kototoeic_part2_progress_v1',
  'kototoeic_part5_progress_v1',
  'kototoeic_part5_wrong_v1',
  'kototoeic_part6_progress_v1',
  'kototoeic_part6_wrong_v1',
  'kototoeic_similar_progress_v1',
  'kototoeic_flashcard_pos_v1',
  'kototoeic_assessment_v1',
]

const PREFIX = 'DTE1:'

export function exportSyncPayload() {
  const data = {}
  for (const key of SYNC_KEYS) {
    try {
      const raw = window.localStorage.getItem(key)
      if (raw !== null) {
        data[key] = JSON.parse(raw)
      }
    } catch {
      // Ignore malformed entry
    }
  }
  return {
    app: 'daily-toeic',
    version: 1,
    exportedAt: new Date().toISOString(),
    data,
  }
}

export function encodeSyncCode() {
  const payload = exportSyncPayload()
  const json = JSON.stringify(payload)
  const bytes = new TextEncoder().encode(json)
  let binary = ''
  for (let i = 0; i < bytes.length; i += 1) {
    binary += String.fromCharCode(bytes[i])
  }
  return PREFIX + btoa(binary)
}

export function importSyncInput(rawInput) {
  const trimmed = (rawInput || '').trim()
  if (!trimmed) {
    throw new Error('請貼上同步碼或選擇備份檔。')
  }

  let jsonText = trimmed
  if (trimmed.startsWith(PREFIX)) {
    const b64 = trimmed.slice(PREFIX.length).replace(/\s+/g, '')
    const binary = atob(b64)
    const bytes = new Uint8Array(binary.length)
    for (let i = 0; i < binary.length; i += 1) {
      bytes[i] = binary.charCodeAt(i)
    }
    jsonText = new TextDecoder().decode(bytes)
  }

  const parsed = JSON.parse(jsonText)
  if (!parsed || typeof parsed !== 'object' || !parsed.data) {
    throw new Error('同步碼或備份檔格式不正確。')
  }

  let appliedKeys = 0
  for (const key of SYNC_KEYS) {
    if (Object.prototype.hasOwnProperty.call(parsed.data, key)) {
      window.localStorage.setItem(key, JSON.stringify(parsed.data[key]))
      appliedKeys += 1
    }
  }

  if (appliedKeys === 0) {
    throw new Error('找不到可匯入的學習進度資料。')
  }

  return {
    appliedKeys,
    exportedAt: parsed.exportedAt || null,
  }
}
