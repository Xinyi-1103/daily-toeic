import { exportSyncPayload, importSyncInput } from './syncStorage'

const GH_CONFIG_KEY = 'daily_toeic_gh_sync_v1'
const GIST_FILENAME = 'daily-toeic-sync.json'
const GIST_DESCRIPTION = 'Daily TOEIC Cloud Sync (Private)'

export function loadGithubSyncConfig() {
  try {
    const raw = window.localStorage.getItem(GH_CONFIG_KEY)
    if (!raw) return null
    const parsed = JSON.parse(raw)
    return parsed?.token ? parsed : null
  } catch {
    return null
  }
}

export function saveGithubSyncConfig(config) {
  try {
    if (!config) {
      window.localStorage.removeItem(GH_CONFIG_KEY)
    } else {
      window.localStorage.setItem(GH_CONFIG_KEY, JSON.stringify(config))
    }
  } catch {
    // Ignore storage errors
  }
}

function ghHeaders(token) {
  return {
    Accept: 'application/vnd.github+json',
    Authorization: `Bearer ${token.trim()}`,
    'Content-Type': 'application/json',
  }
}

export async function connectGithubToken(rawToken) {
  const token = (rawToken || '').trim()
  if (!token) {
    throw new Error('請輸入 GitHub Token。')
  }

  // 1. Verify token & fetch username
  const userRes = await fetch('https://api.github.com/user', {
    headers: ghHeaders(token),
  })
  if (!userRes.ok) {
    throw new Error('Token 驗證失敗，請確認代碼是否正確且未過期。')
  }
  const user = await userRes.json()

  // 2. Find existing secret gist for Daily TOEIC
  const gistsRes = await fetch('https://api.github.com/gists?per_page=100', {
    headers: ghHeaders(token),
  })
  if (!gistsRes.ok) {
    throw new Error('無法讀取 Gist，請確認此 Token 已勾選「gist」權限。')
  }
  const gists = await gistsRes.json()
  const existing = gists.find(
    (g) => g.files && Object.prototype.hasOwnProperty.call(g.files, GIST_FILENAME)
  )

  const config = {
    token,
    username: user.login || 'GitHub User',
    gistId: existing ? existing.id : null,
    lastSyncedAt: null,
  }
  saveGithubSyncConfig(config)
  return { config, foundExisting: Boolean(existing) }
}

export async function pushToGithubGist(configInput) {
  const config = configInput || loadGithubSyncConfig()
  if (!config?.token) {
    throw new Error('尚未設定 GitHub Token。')
  }

  const payload = exportSyncPayload()
  const body = {
    description: GIST_DESCRIPTION,
    public: false,
    files: {
      [GIST_FILENAME]: {
        content: JSON.stringify(payload, null, 2),
      },
    },
  }

  let url = 'https://api.github.com/gists'
  let method = 'POST'
  if (config.gistId) {
    url = `https://api.github.com/gists/${config.gistId}`
    method = 'PATCH'
  }

  const res = await fetch(url, {
    method,
    headers: ghHeaders(config.token),
    body: JSON.stringify(body),
  })

  if (!res.ok) {
    throw new Error('上傳至 GitHub Gist 失敗，請確認 Token 具備 gist 權限。')
  }

  const savedGist = await res.json()
  const updated = {
    ...config,
    gistId: savedGist.id,
    lastSyncedAt: payload.exportedAt,
  }
  saveGithubSyncConfig(updated)
  return updated
}

export async function pullFromGithubGist(configInput) {
  const config = configInput || loadGithubSyncConfig()
  if (!config?.token) {
    throw new Error('尚未設定 GitHub Token。')
  }

  let gistId = config.gistId
  if (!gistId) {
    const { config: refreshed } = await connectGithubToken(config.token)
    gistId = refreshed.gistId
    if (!gistId) {
      return { applied: false, reason: 'no-remote-gist', config: refreshed }
    }
  }

  const res = await fetch(`https://api.github.com/gists/${gistId}`, {
    headers: ghHeaders(config.token),
  })
  if (!res.ok) {
    throw new Error('無法從 GitHub 讀取同步資料。')
  }

  const gist = await res.json()
  const file = gist.files?.[GIST_FILENAME]
  if (!file?.content) {
    return { applied: false, reason: 'empty-file', config }
  }

  const result = importSyncInput(file.content)
  const updated = {
    ...config,
    gistId,
    lastSyncedAt: result.exportedAt || new Date().toISOString(),
  }
  saveGithubSyncConfig(updated)
  return { applied: true, config: updated, exportedAt: result.exportedAt }
}

export async function checkRemoteNewerAndPull(configInput) {
  const config = configInput || loadGithubSyncConfig()
  if (!config?.token || !config?.gistId) {
    return { updated: false }
  }

  try {
    const res = await fetch(`https://api.github.com/gists/${config.gistId}`, {
      headers: ghHeaders(config.token),
    })
    if (!res.ok) return { updated: false }
    const gist = await res.json()
    const file = gist.files?.[GIST_FILENAME]
    if (!file?.content) return { updated: false }

    const parsed = JSON.parse(file.content)
    const remoteTime = parsed?.exportedAt ? Date.parse(parsed.exportedAt) : 0
    const localTime = config.lastSyncedAt ? Date.parse(config.lastSyncedAt) : 0

    if (remoteTime > localTime) {
      importSyncInput(file.content)
      const nextConfig = {
        ...config,
        lastSyncedAt: parsed.exportedAt,
      }
      saveGithubSyncConfig(nextConfig)
      return { updated: true, config: nextConfig }
    }
    return { updated: false, config }
  } catch {
    return { updated: false }
  }
}
