import { useState, useEffect, useCallback } from 'react'
import {
  Volume2,
  Turtle,
  RotateCw,
  ChevronLeft,
  ChevronRight,
  Check,
  Bookmark,
  Sparkles,
} from 'lucide-react'
import { speakEnglish } from '../utils/speech'

const CATEGORY_LABELS = {
  custom: '錯題新增',
  business: '商務經營',
  finance: '財務金融',
  workplace: '職場管理',
  travel: '採購物流',
}

const FLASHCARD_POS_KEY = 'kototoeic_flashcard_pos_v1'

function loadSavedIndex(key) {
  try {
    const raw = window.localStorage.getItem(FLASHCARD_POS_KEY)
    const map = raw ? JSON.parse(raw) : {}
    return typeof map[key] === 'number' ? map[key] : 0
  } catch {
    return 0
  }
}

function saveIndex(key, idx) {
  try {
    const raw = window.localStorage.getItem(FLASHCARD_POS_KEY)
    const map = raw ? JSON.parse(raw) : {}
    map[key] = idx
    window.localStorage.setItem(FLASHCARD_POS_KEY, JSON.stringify(map))
  } catch {
    // Ignore storage errors
  }
}

export function FlashcardStage({
  words,
  filterKey = 'default',
  wordStatus,
  onMarkStatus,
}) {
  const [index, setIndex] = useState(() => loadSavedIndex(filterKey))
  const [flipped, setFlipped] = useState(false)

  const safeIndex = words.length > 0 ? index % words.length : 0
  const current = words[safeIndex]

  useEffect(() => {
    setIndex(loadSavedIndex(filterKey))
    setFlipped(false)
  }, [filterKey])

  useEffect(() => {
    if (words.length > 0) {
      saveIndex(filterKey, safeIndex)
    }
  }, [filterKey, safeIndex, words.length])

  const goPrev = useCallback(() => {
    if (words.length === 0) return
    setFlipped(false)
    setIndex((prev) => (prev - 1 + words.length) % words.length)
  }, [words.length])

  const goNext = useCallback(() => {
    if (words.length === 0) return
    setFlipped(false)
    setIndex((prev) => (prev + 1) % words.length)
  }, [words.length])

  const handleJudge = useCallback(
    (status) => {
      if (!current) return
      onMarkStatus(current.id, status)
      setFlipped(false)
      setIndex((prev) => (prev + 1) % words.length)
    },
    [current, onMarkStatus, words.length]
  )

  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') return
      if (e.code === 'Space') {
        e.preventDefault()
        setFlipped((f) => !f)
      } else if (e.code === 'ArrowRight') {
        goNext()
      } else if (e.code === 'ArrowLeft') {
        goPrev()
      } else if (e.key === '1') {
        handleJudge('review')
      } else if (e.key === '2') {
        handleJudge('mastered')
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [goNext, goPrev, handleJudge])

  if (!current) {
    return (
      <div className="empty-state">
        <p>目前這個篩選條件下沒有單字。</p>
      </div>
    )
  }

  const status = wordStatus[current.id]

  return (
    <section className="stage-panel" aria-label="單字卡練習區">
      <div className="flashcard-scene">
        <div
          className="flashcard-card"
          role="button"
          tabIndex={0}
          aria-pressed={flipped}
          onClick={() => setFlipped((f) => !f)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') {
              e.preventDefault()
              setFlipped((f) => !f)
            }
          }}
        >
          <div className="card-meta-row">
            <div className="meta-badges">
              {current.isCustom ? (
                <span className="tag-badge is-bsl">錯題新增</span>
              ) : current.isPhrase ? (
                <span className="tag-badge is-bsl">重點片語</span>
              ) : current.order ? (
                <span className="tag-badge is-bsl">#{current.order}</span>
              ) : (
                <span className="tag-badge">
                  {CATEGORY_LABELS[current.category] || current.category}
                </span>
              )}
              {current.bslRank && (
                <span className="tag-badge is-bsl">BSL #{current.bslRank}</span>
              )}
              {current.tier && (
                <span className="tag-badge is-level">{current.level}</span>
              )}
              {status === 'mastered' && (
                <span className="tag-badge is-mastered">已學會</span>
              )}
              {status === 'review' && (
                <span className="tag-badge is-review">待複習</span>
              )}
            </div>
            <span className="card-index">
              {safeIndex + 1} / {words.length}
            </span>
          </div>

          {!flipped ? (
            <div className="card-front-body">
              <h2 className="word-display">{current.word}</h2>
              <div className="word-phonetic-row">
                <span className="pos-label">{current.partOfSpeech}</span>
                {current.phonetic && <span>{current.phonetic}</span>}
              </div>
              <div className="audio-btn-group">
                <button
                  type="button"
                  className="audio-btn"
                  onClick={(e) => {
                    e.stopPropagation()
                    speakEnglish(current.word)
                  }}
                >
                  <Volume2 size={17} />
                  聆聽發音
                </button>
                <button
                  type="button"
                  className="audio-btn is-slow"
                  aria-label="慢速發音"
                  title="慢速發音 (0.65x)"
                  onClick={(e) => {
                    e.stopPropagation()
                    speakEnglish(current.word, 0.65)
                  }}
                >
                  <Turtle size={17} />
                  慢速
                </button>
              </div>

              {current.example && (
                <div className="front-example-box">
                  <p className="front-example-en">{current.example}</p>
                  <button
                    type="button"
                    className="mini-audio-btn"
                    aria-label="朗讀例句"
                    onClick={(e) => {
                      e.stopPropagation()
                      speakEnglish(current.example, 0.92)
                    }}
                  >
                    <Volume2 size={14} />
                  </button>
                </div>
              )}
            </div>
          ) : (
            <div className="card-back-body">
              <div className="back-meaning-head">
                <div>
                  <div className="back-word-small">
                    {current.word}{' '}
                    <span className="pos-label">{current.partOfSpeech}</span>
                  </div>
                  <div className="back-meaning-main">{current.meaning}</div>
                </div>
                <div className="audio-btn-group">
                  <button
                    type="button"
                    className="audio-btn"
                    onClick={(e) => {
                      e.stopPropagation()
                      speakEnglish(current.word)
                    }}
                  >
                    <Volume2 size={16} />
                    單字發音
                  </button>
                  <button
                    type="button"
                    className="audio-btn is-slow"
                    aria-label="慢速發音"
                    title="慢速發音 (0.65x)"
                    onClick={(e) => {
                      e.stopPropagation()
                      speakEnglish(current.word, 0.65)
                    }}
                  >
                    <Turtle size={16} />
                    慢速
                  </button>
                </div>
              </div>

              <div className="example-section">
                <div className="example-en-row">
                  <p className="example-en">{current.example}</p>
                  <button
                    type="button"
                    className="mini-audio-btn"
                    aria-label="朗讀例句"
                    onClick={(e) => {
                      e.stopPropagation()
                      speakEnglish(current.example, 0.92)
                    }}
                  >
                    <Volume2 size={15} />
                  </button>
                </div>
                <p className="example-zh">{current.exampleZh}</p>
              </div>

              <div className="tip-line">
                <Sparkles size={15} />
                <span>{current.tip}</span>
              </div>
            </div>
          )}

          <div className="flip-hint">
            <RotateCw size={14} />
            <span>{flipped ? '點擊卡片翻回正面' : '點擊卡片或按空白鍵查看中文與例句'}</span>
          </div>
        </div>
      </div>

      <div className="card-controls">
        <button
          type="button"
          className="icon-nav-btn"
          aria-label="上一個單字"
          onClick={goPrev}
        >
          <ChevronLeft size={20} />
        </button>

        <button
          type="button"
          className="judge-btn is-review"
          onClick={() => handleJudge('review')}
        >
          <Bookmark size={17} />
          再複習
        </button>

        <button
          type="button"
          className="judge-btn is-mastered"
          onClick={() => handleJudge('mastered')}
        >
          <Check size={17} />
          已學會
        </button>

        <button
          type="button"
          className="icon-nav-btn"
          aria-label="下一個單字"
          onClick={goNext}
        >
          <ChevronRight size={20} />
        </button>
      </div>

      <p className="shortcut-hint">
        快捷鍵：空白鍵翻面 / 左右方向鍵切換 / 1 標記再複習 / 2 標記已學會
      </p>
    </section>
  )
}
