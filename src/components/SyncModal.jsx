import { useState, useRef } from 'react'
import {
  X,
  RefreshCw,
  Cloud,
  CloudUpload,
  CloudDownload,
  Unlink,
  Download,
  Upload,
  ExternalLink,
} from 'lucide-react'
import { exportSyncPayload, importSyncInput } from '../utils/syncStorage'
import {
  loadGithubSyncConfig,
  saveGithubSyncConfig,
  connectGithubToken,
  pushToGithubGist,
  pullFromGithubGist,
} from '../utils/githubSync'

function formatSyncedTime(iso) {
  if (!iso) return '尚未同步'
  try {
    const d = new Date(iso)
    return d.toLocaleString('zh-TW', {
      month: 'numeric',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    })
  } catch {
    return iso
  }
}

export function SyncModal({ onClose, onConfigChange }) {
  const [config, setConfig] = useState(loadGithubSyncConfig)
  const [tokenInput, setTokenInput] = useState('')
  const [busy, setBusy] = useState(false)
  const [statusMsg, setStatusMsg] = useState(null)
  const [isError, setIsError] = useState(false)
  const fileInputRef = useRef(null)

  const handleConnect = async (e) => {
    e.preventDefault()
    if (!tokenInput.trim()) return
    setBusy(true)
    setStatusMsg(null)
    setIsError(false)

    try {
      const { config: connected, foundExisting } =
        await connectGithubToken(tokenInput)

      if (foundExisting) {
        const pulled = await pullFromGithubGist(connected)
        setConfig(pulled.config)
        onConfigChange?.(pulled.config)
        setStatusMsg('已連線並找到雲端紀錄！正在載入最新進度...')
        window.setTimeout(() => window.location.reload(), 700)
      } else {
        const pushed = await pushToGithubGist(connected)
        setConfig(pushed)
        onConfigChange?.(pushed)
        setTokenInput('')
        setStatusMsg(
          `已連線（@${pushed.username}）並建立私人雲端備份！現在到另一台裝置輸入同一組代碼就會自動同步。`
        )
      }
    } catch (err) {
      setIsError(true)
      setStatusMsg(err.message || '連線失敗，請確認 Token 是否正確。')
    } finally {
      setBusy(false)
    }
  }

  const handlePush = async () => {
    setBusy(true)
    setStatusMsg(null)
    setIsError(false)
    try {
      const updated = await pushToGithubGist(config)
      setConfig(updated)
      onConfigChange?.(updated)
      setStatusMsg('已將本機進度上傳至 GitHub 雲端！')
    } catch (err) {
      setIsError(true)
      setStatusMsg(err.message || '上傳失敗。')
    } finally {
      setBusy(false)
    }
  }

  const handlePull = async () => {
    setBusy(true)
    setStatusMsg(null)
    setIsError(false)
    try {
      const result = await pullFromGithubGist(config)
      if (!result.applied) {
        setIsError(true)
        setStatusMsg('雲端尚未有同步紀錄，請先在有進度的裝置按「上傳進度」。')
      } else {
        setConfig(result.config)
        onConfigChange?.(result.config)
        setStatusMsg('已從雲端拉取最新進度，正在重新載入...')
        window.setTimeout(() => window.location.reload(), 700)
      }
    } catch (err) {
      setIsError(true)
      setStatusMsg(err.message || '下載失敗。')
    } finally {
      setBusy(false)
    }
  }

  const handleDisconnect = () => {
    saveGithubSyncConfig(null)
    setConfig(null)
    onConfigChange?.(null)
    setIsError(false)
    setStatusMsg('已解除此裝置的 GitHub 同步連線（本機進度不受影響）。')
  }

  const handleDownloadJson = () => {
    const payload = exportSyncPayload()
    const blob = new Blob([JSON.stringify(payload, null, 2)], {
      type: 'application/json',
    })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `daily-toeic-backup-${new Date().toISOString().slice(0, 10)}.json`
    a.click()
    URL.revokeObjectURL(url)
    setIsError(false)
    setStatusMsg('已下載 JSON 備份檔。')
  }

  const handleFileUpload = (e) => {
    const file = e.target.files?.[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = () => {
      try {
        importSyncInput(String(reader.result || ''))
        setIsError(false)
        setStatusMsg('備份檔匯入成功！正在重新載入...')
        window.setTimeout(() => window.location.reload(), 600)
      } catch (err) {
        setIsError(true)
        setStatusMsg(err.message || '備份檔格式不正確。')
      }
    }
    reader.readAsText(file)
  }

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label="GitHub 雲端同步設定"
      onClick={onClose}
    >
      <div className="modal-panel" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <div className="modal-title-group">
            <Cloud size={18} />
            <h2>GitHub 雲端自動同步</h2>
          </div>
          <button
            type="button"
            className="mini-audio-btn"
            aria-label="關閉視窗"
            onClick={onClose}
          >
            <X size={16} />
          </button>
        </div>

        {!config ? (
          <>
            <p className="modal-desc">
              在手機與電腦都貼上同一組 GitHub Token，系統會透過你帳號下的**私人 Gist**自動同步所有單字、片語、待複習與 Part 5 進度。
            </p>

            <div className="sync-guide">
              <span>如何取得代碼（30 秒完成）：</span>
              <ol>
                <li>
                  前往{' '}
                  <a
                    href="https://github.com/settings/tokens/new?description=Daily%20TOEIC%20Sync&scopes=gist"
                    target="_blank"
                    rel="noreferrer"
                    className="ghost-link"
                  >
                    GitHub 建立 Token 頁面 <ExternalLink size={12} />
                  </a>
                </li>
                <li>
                  確認只勾選 <strong>gist</strong> 權限，Expiration 選{' '}
                  <strong>No expiration</strong>，點 Generate token。
                </li>
                <li>將產生的 `ghp_...` 代碼分別貼到電腦與手機的下方欄位即可！</li>
              </ol>
            </div>

            <form className="sync-section" onSubmit={handleConnect}>
              <label className="sync-section-label" htmlFor="gh-token-input">
                貼上你的 GitHub Token
              </label>
              <input
                id="gh-token-input"
                type="password"
                className="sync-token-input"
                value={tokenInput}
                onChange={(e) => setTokenInput(e.target.value)}
                placeholder="ghp_xxxxxxxxxxxxxxxxxxxx"
                autoComplete="off"
              />
              <button
                type="submit"
                className="primary-btn"
                disabled={busy || !tokenInput.trim()}
              >
                <RefreshCw size={15} />
                {busy ? '連線同步中...' : '連線並開始同步'}
              </button>
            </form>
          </>
        ) : (
          <div className="sync-section">
            <div className="sync-connected-box">
              <div className="sync-connected-row">
                <span className="sync-section-label">
                  已連線帳號：@{config.username}
                </span>
                <span className="tag-badge is-mastered">自動同步開啟</span>
              </div>
              <span className="sync-meta-time">
                上次同步：{formatSyncedTime(config.lastSyncedAt)}
              </span>
            </div>

            <div className="sync-btn-row">
              <button
                type="button"
                className="primary-btn"
                disabled={busy}
                onClick={handlePush}
              >
                <CloudUpload size={15} />
                {busy ? '處理中...' : '立即上傳進度'}
              </button>
              <button
                type="button"
                className="secondary-review-btn"
                disabled={busy}
                onClick={handlePull}
              >
                <CloudDownload size={15} />
                從雲端拉取
              </button>
              <button
                type="button"
                className="secondary-review-btn"
                disabled={busy}
                onClick={handleDisconnect}
              >
                <Unlink size={15} />
                解除連線
              </button>
            </div>
          </div>
        )}

        <div className="sync-divider" />

        <div className="sync-section">
          <span className="sync-section-label">本機檔案備份（選用）</span>
          <div className="sync-btn-row">
            <button
              type="button"
              className="secondary-review-btn"
              onClick={handleDownloadJson}
            >
              <Download size={15} />
              下載 JSON 備份
            </button>
            <button
              type="button"
              className="secondary-review-btn"
              onClick={() => fileInputRef.current?.click()}
            >
              <Upload size={15} />
              匯入 JSON 備份
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept=".json,application/json"
              hidden
              onChange={handleFileUpload}
            />
          </div>
        </div>

        {statusMsg && (
          <p className={`sync-status ${isError ? 'is-error' : 'is-ok'}`}>
            {statusMsg}
          </p>
        )}
      </div>
    </div>
  )
}
