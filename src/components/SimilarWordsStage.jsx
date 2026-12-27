import { useState, useMemo, useEffect, useCallback } from 'react'
import {
  Volume2,
  Check,
  Plus,
  ChevronLeft,
  ChevronRight,
  RotateCcw,
  Sparkles,
  CheckCircle2,
} from 'lucide-react'
import { SIMILAR_GROUPS, SIMILAR_TYPES } from '../data/similarWords'
import { speakEnglish } from '../utils/speech'

const SIMILAR_STORAGE_KEY = 'kototoeic_similar_progress_v1'

function loadSimilarProgress() {
  try {
    const raw = window.localStorage.getItem(SIMILAR_STORAGE_KEY)
    if (!raw) return { meaningDone: [], sentenceDone: [] }
    const parsed = JSON.parse(raw)
    return {
      meaningDone: Array.isArray(parsed.meaningDone) ? parsed.meaningDone : [],
      sentenceDone: Array.isArray(parsed.sentenceDone)
        ? parsed.sentenceDone
        : [],
    }
  } catch {
    return { meaningDone: [], sentenceDone: [] }
  }
}

function shuffleWithSeed(items, seed) {
  const arr = [...items]
  let s = seed + 17
  for (let i = arr.length - 1; i > 0; i -= 1) {
    s = (s * 9301 + 49297) % 233280
    const j = s % (i + 1)
    ;[arr[i], arr[j]] = [arr[j], arr[i]]
  }
  return arr
}

export function SimilarWordsStage({
  allLibraryWords,
  wordStatus,
  onToggleWordReview,
}) {
  const [typeFilter, setTypeFilter] = useState('all')
  const [playMode, setPlayMode] = useState('meaning') // 'meaning' | 'sentence'
  const [groupIndex, setGroupIndex] = useState(0)
  const [progress, setProgress] = useState(loadSimilarProgress)

  const [selectedWord, setSelectedWord] = useState(null)
  const [matchedWords, setMatchedWords] = useState([])
  const [wrongPair, setWrongPair] = useState(null)
  const [mistakes, setMistakes] = useState(0)
  const [shuffleSeed, setShuffleSeed] = useState(1)

  useEffect(() => {
    try {
      window.localStorage.setItem(SIMILAR_STORAGE_KEY, JSON.stringify(progress))
    } catch {
      // Ignore storage errors
    }
  }, [progress])

  const filteredGroups = useMemo(() => {
    if (typeFilter === 'all') return SIMILAR_GROUPS
    return SIMILAR_GROUPS.filter((g) => g.type === typeFilter)
  }, [typeFilter])

  const safeIndex =
    filteredGroups.length > 0 ? groupIndex % filteredGroups.length : 0
  const currentGroup = filteredGroups[safeIndex] || SIMILAR_GROUPS[0]

  const libraryMap = useMemo(() => {
    const map = new Map()
    for (const w of allLibraryWords || []) {
      const key = w.word.toLowerCase()
      if (!map.has(key)) map.set(key, w)
    }
    return map
  }, [allLibraryWords])

  const resetRound = useCallback(() => {
    setSelectedWord(null)
    setMatchedWords([])
    setWrongPair(null)
    setMistakes(0)
    setShuffleSeed((s) => s + 1)
  }, [])

  useEffect(() => {
    resetRound()
  }, [currentGroup.id, playMode, resetRound])

  const rightColumnItems = useMemo(() => {
    const base = currentGroup.items.map((item, idx) => ({
      word: item.word,
      key: `${currentGroup.id}-${idx}`,
      label:
        playMode === 'meaning'
          ? `${item.partOfSpeech} ${item.meaning}`
          : item.blankSentence,
    }))
    return shuffleWithSeed(base, shuffleSeed + safeIndex * 13)
  }, [currentGroup, playMode, shuffleSeed, safeIndex])

  const isRoundComplete = matchedWords.length === currentGroup.items.length

  const handleRightPick = (rightItem) => {
    if (!selectedWord || matchedWords.includes(rightItem.word)) return

    if (selectedWord === rightItem.word) {
      const nextMatched = [...matchedWords, rightItem.word]
      setMatchedWords(nextMatched)
      setSelectedWord(null)
      setWrongPair(null)

      if (nextMatched.length === currentGroup.items.length) {
        setProgress((prev) => {
          const field = playMode === 'meaning' ? 'meaningDone' : 'sentenceDone'
          const list = prev[field] || []
          if (list.includes(currentGroup.id)) return prev
          return {
            ...prev,
            [field]: [...list, currentGroup.id],
          }
        })
      }
    } else {
      setMistakes((m) => m + 1)
      setWrongPair({ left: selectedWord, right: rightItem.word })
      window.setTimeout(() => {
        setWrongPair(null)
      }, 550)
    }
  }

  const goPrevGroup = () => {
    setGroupIndex(
      (prev) => (prev - 1 + filteredGroups.length) % filteredGroups.length
    )
  }

  const goNextGroup = () => {
    setGroupIndex((prev) => (prev + 1) % filteredGroups.length)
  }

  const doneCountInMode =
    playMode === 'meaning'
      ? progress.meaningDone.length
      : progress.sentenceDone.length

  return (
    <section className="stage-panel" aria-label="相似詞配對練習">
      <div className="filter-bar">
        <div className="category-pills" role="group" aria-label="相似詞分類">
          {SIMILAR_TYPES.map((t) => (
            <button
              key={t.id}
              type="button"
              className={`pill-btn ${typeFilter === t.id ? 'is-active' : ''}`}
              onClick={() => {
                setTypeFilter(t.id)
                setGroupIndex(0)
              }}
            >
              {t.label}
            </button>
          ))}
        </div>

        <div className="filter-actions">
          <div className="cal-view-toggle" role="tablist" aria-label="配對模式切換">
            <button
              type="button"
              role="tab"
              aria-selected={playMode === 'meaning'}
              className={`cal-view-btn similar-mode-btn ${
                playMode === 'meaning' ? 'is-active' : ''
              }`}
              onClick={() => setPlayMode('meaning')}
            >
              英中配對
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={playMode === 'sentence'}
              className={`cal-view-btn similar-mode-btn ${
                playMode === 'sentence' ? 'is-active' : ''
              }`}
              onClick={() => setPlayMode('sentence')}
            >
              例句配對
            </button>
          </div>

          <span className="tag-badge is-bsl">
            已完成 {doneCountInMode}/{SIMILAR_GROUPS.length} 組
          </span>
        </div>
      </div>

      {/* Compact group navigator strip */}
      <div className="similar-group-strip" role="tablist" aria-label="組別快速切換">
        {filteredGroups.map((grp, idx) => {
          const isMeaningDone = progress.meaningDone.includes(grp.id)
          const isSentenceDone = progress.sentenceDone.includes(grp.id)
          const doneInCurrent =
            playMode === 'meaning' ? isMeaningDone : isSentenceDone
          return (
            <button
              key={grp.id}
              type="button"
              role="tab"
              aria-selected={idx === safeIndex}
              className={`similar-idx-btn ${idx === safeIndex ? 'is-active' : ''} ${
                doneInCurrent ? 'is-done' : ''
              }`}
              title={grp.title}
              onClick={() => setGroupIndex(idx)}
            >
              {idx + 1}
            </button>
          )
        })}
      </div>

      <div className="quiz-surface">
        <div className="quiz-header">
          <div className="meta-badges">
            <span className="tag-badge is-bsl">
              {currentGroup.type === 'lookalike' ? '形近字' : '義近字'} · 第{' '}
              {safeIndex + 1} 組
            </span>
            <span className="tag-badge">
              {playMode === 'meaning'
                ? '點左邊英文 → 配對右邊中文'
                : '點左邊英文 → 配對右邊例句空格'}
            </span>
            {progress.meaningDone.includes(currentGroup.id) && (
              <span className="tag-badge is-mastered">英中 ✓</span>
            )}
            {progress.sentenceDone.includes(currentGroup.id) && (
              <span className="tag-badge is-mastered">例句 ✓</span>
            )}
          </div>

          <div className="meta-badges">
            <button
              type="button"
              className="mini-audio-btn"
              aria-label="上一組"
              onClick={goPrevGroup}
            >
              <ChevronLeft size={16} />
            </button>
            <button
              type="button"
              className="mini-audio-btn"
              aria-label="下一組"
              onClick={goNextGroup}
            >
              <ChevronRight size={16} />
            </button>
          </div>
        </div>

        {/* Matching Board */}
        <div className="similar-board">
          <div className="similar-col" aria-label="英文單字欄">
            {currentGroup.items.map((item) => {
              const isMatched = matchedWords.includes(item.word)
              const isSelected = selectedWord === item.word
              const isWrong = wrongPair?.left === item.word

              return (
                <div
                  key={item.word}
                  className={`similar-card ${isSelected ? 'is-selected' : ''} ${
                    isMatched ? 'is-matched' : ''
                  } ${isWrong ? 'is-wrong' : ''}`}
                >
                  <button
                    type="button"
                    disabled={isMatched}
                    className="similar-word-pick"
                    onClick={() => setSelectedWord(item.word)}
                  >
                    <span className="similar-word-en">{item.word}</span>
                    <span className="similar-word-meta">
                      {item.partOfSpeech} {item.phonetic}
                    </span>
                  </button>
                  <button
                    type="button"
                    className="mini-audio-btn"
                    aria-label={`發音 ${item.word}`}
                    onClick={() => speakEnglish(item.word)}
                  >
                    <Volume2 size={14} />
                  </button>
                </div>
              )
            })}
          </div>

          <div className="similar-col" aria-label="配對目標欄">
            {rightColumnItems.map((target) => {
              const isMatched = matchedWords.includes(target.word)
              const isWrong = wrongPair?.right === target.word

              return (
                <button
                  key={target.key}
                  type="button"
                  disabled={isMatched || !selectedWord}
                  className={`similar-target-card ${
                    isMatched ? 'is-matched' : ''
                  } ${isWrong ? 'is-wrong' : ''} ${
                    selectedWord && !isMatched ? 'is-awaiting' : ''
                  }`}
                  onClick={() => handleRightPick(target)}
                >
                  <span className="similar-target-text">{target.label}</span>
                  {isMatched && <CheckCircle2 size={17} />}
                </button>
              )
            })}
          </div>
        </div>

        {/* Completion Review & Distinction Box */}
        {isRoundComplete && (
          <div className="similar-complete-box">
            <div className="similar-complete-head">
              <div className="similar-complete-title">
                <Sparkles size={16} />
                <span>
                  配對完成！{mistakes === 0 ? '零失誤一次過關' : `失誤 ${mistakes} 次`}
                </span>
              </div>

              <div className="feedback-actions">
                <button
                  type="button"
                  className="secondary-review-btn"
                  onClick={resetRound}
                >
                  <RotateCcw size={14} />
                  再玩一次
                </button>
                <button
                  type="button"
                  className="secondary-review-btn"
                  onClick={() =>
                    setPlayMode((m) =>
                      m === 'meaning' ? 'sentence' : 'meaning'
                    )
                  }
                >
                  切換{playMode === 'meaning' ? '例句配對' : '英中配對'}
                </button>
                <button
                  type="button"
                  className="primary-btn"
                  onClick={goNextGroup}
                >
                  下一組
                  <ChevronRight size={15} />
                </button>
              </div>
            </div>

            <div className="similar-distinction">
              <span className="part5-pick-label">易混淆差異筆記</span>
              <p>{currentGroup.distinction}</p>
            </div>

            <div className="similar-review-list">
              {currentGroup.items.map((item) => {
                const existing = libraryMap.get(item.word.toLowerCase())
                const targetId =
                  existing?.id ||
                  `custom-${item.word.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`
                const isSaved = wordStatus[targetId] === 'review'

                return (
                  <div key={item.word} className="similar-review-row">
                    <div className="similar-review-copy">
                      <div className="similar-review-top">
                        <span className="day-item-word">{item.word}</span>
                        <span className="pos-label">{item.partOfSpeech}</span>
                        <span className="word-row-zh">{item.meaning}</span>
                      </div>
                      <p className="word-row-example">{item.example}</p>
                      <p className="example-zh">{item.exampleZh}</p>
                    </div>

                    <div className="day-item-actions">
                      <button
                        type="button"
                        className="mini-audio-btn"
                        aria-label={`朗讀 ${item.word}`}
                        onClick={() => speakEnglish(item.word)}
                      >
                        <Volume2 size={14} />
                      </button>
                      <button
                        type="button"
                        className={`part5-pick-chip ${isSaved ? 'is-saved' : ''}`}
                        onClick={() =>
                          onToggleWordReview(
                            {
                              word: item.word,
                              partOfSpeech: item.partOfSpeech,
                              meaning: item.meaning,
                              example: item.example,
                              exampleZh: item.exampleZh,
                              tip: `相似詞辨析：${currentGroup.title}`,
                            },
                            existing?.id || null
                          )
                        }
                      >
                        {isSaved ? <Check size={13} /> : <Plus size={13} />}
                        <span>{isSaved ? '待複習中' : '加待複習'}</span>
                        {!existing && (
                          <span className="part5-new-tag">新創</span>
                        )}
                      </button>
                    </div>
                  </div>
                )
              })}
            </div>
          </div>
        )}
      </div>
    </section>
  )
}
