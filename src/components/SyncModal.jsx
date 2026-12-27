import { useState, useRef } from 'react'
import { Copy, Check, Download, Upload, X, RefreshCw } from 'lucide-react'
import {
  encodeSyncCode,
  exportSyncPayload,
  importSyncInput,
} from '../utils/syncStorage'

export function SyncModal({ onClose }) {
  const [copied, setCopied] = useState(false)
  const [importText, setImportText] = useState('')
  const [statusMsg, setStatusMsg] = useState(null)
  const [isError, setIsError] = useState(false)
  const fileInputRef = useRef(null)

  const handleCopyCode = async () => {
    try {
      const code = encodeSyncCode()
      await navigator.clipboard.writeText(code)
      setCopied(true)
      setIsError(false)
      setStatusMsg('已複製同步碼！貼到手機打開本網站並匯入即可同步。')
      window.setTimeout(() => setCopied(false), 2500)
    } catch {
      const code = encodeSyncCode()
      setImportText(code)
      setIsError(false)
      setStatusMsg('瀏覽器不支援自動複製，已將同步碼顯示在下方框中，請手動全選複製。')
    }
  }

  const handleDownloadJson = () => {
    const payload = exportSyncPayload()
    const blob = new Blob([JSON.stringify(payload, null, 2)], {
      type: 'application/json',
    })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    const dateStr = new Date().toISOString().slice(0, 10)
    a.href = url
    a.download = `daily-toeic-backup-${dateStr}.json`
    a.click()
    URL.revokeObjectURL(url)
    setIsError(false)
    setStatusMsg('已下載進度備份檔 (.json)。')
  }

  const handleApplyImport = () => {
    try {
      importSyncInput(importText)
      setIsError(false)
      setStatusMsg('同步成功！正在重新載入最新進度...')
      window.setTimeout(() => {
        window.location.reload()
      }, 600)
    } catch (err) {
      setIsError(true)
      setStatusMsg(err.message || '匯入失敗，請確認同步碼完整無缺。')
    }
  }

  const handleFileUpload = (e) => {
    const file = e.target.files?.[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = () => {
      try {
        importSyncInput(String(reader.result || ''))
        setIsError(false)
        setStatusMsg('備份檔匯入成功！正在重新載入最新進度...')
        window.setTimeout(() => {
          window.location.reload()
        }, 600)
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
      aria-label="跨裝置同步與備份進度"
      onClick={onClose}
    >
      <div className="modal-panel" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <div className="modal-title-group">
            <RefreshCw size={18} />
            <h2>手機與電腦進度同步</h2>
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

        <p className="modal-desc">
          包含所有單字／片語熟練度、待複習清單、Part 5 10 回作答進度與七日打卡紀錄。免登入帳號即可透過同步碼或備份檔在手機與電腦間轉移。
        </p>

        <div className="sync-section">
          <span className="sync-section-label">1. 從這台裝置匯出</span>
          <div className="sync-btn-row">
            <button
              type="button"
              className="primary-btn"
              onClick={handleCopyCode}
            >
              {copied ? <Check size={15} /> : <Copy size={15} />}
              {copied ? '已複製同步碼' : '一鍵複製同步碼'}
            </button>
            <button
              type="button"
              className="secondary-review-btn"
              onClick={handleDownloadJson}
            >
              <Download size={15} />
              下載 JSON 備份檔
            </button>
          </div>
        </div>

        <div className="sync-section">
          <span className="sync-section-label">2. 匯入到這台裝置</span>
          <textarea
            className="sync-textarea"
            rows={4}
            value={importText}
            onChange={(e) => setImportText(e.target.value)}
            placeholder="貼上從另一台裝置複製的 DTE1:... 同步碼，或貼上備份檔內容..."
          />
          <div className="sync-btn-row">
            <button
              type="button"
              className="primary-btn"
              onClick={handleApplyImport}
            >
              <Upload size={15} />
              套用同步碼
            </button>
            <button
              type="button"
              className="secondary-review-btn"
              onClick={() => fileInputRef.current?.click()}
            >
              <Upload size={15} />
              選擇 JSON 檔匯入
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
