import { useState, useMemo, useEffect, useCallback } from 'react'
import {
  CheckCircle2,
  XCircle,
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  RotateCcw,
  Timer,
  Bookmark,
  Volume2,
  Plus,
  Check,
} from 'lucide-react'
import { PART5_CATEGORIES, PART5_SETS } from '../data/part5Questions'
import { speakEnglish } from '../utils/speech'

const WRONG_STORAGE_KEY = 'kototoeic_part5_wrong_v1'
const PROGRESS_STORAGE_KEY = 'kototoeic_part5_progress_v1'
const OPTION_LETTERS = ['A', 'B', 'C', 'D']
const TIMER_SECONDS = 600 // 10 minutes

function loadWrongIds() {
  try {
    const raw = window.localStorage.getItem(WRONG_STORAGE_KEY)
    const parsed = raw ? JSON.parse(raw) : []
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
}

function loadPart5State() {
  try {
    const raw = window.localStorage.getItem(PROGRESS_STORAGE_KEY)
    if (!raw) {
      return { activeSetId: 'set-1', answers: {}, positions: {} }
    }
    const parsed = JSON.parse(raw)
    return {
      activeSetId: parsed.activeSetId || 'set-1',
      answers: parsed.answers || {},
      positions: parsed.positions || {},
    }
  } catch {
    return { activeSetId: 'set-1', answers: {}, positions: {} }
  }
}

function formatTime(sec) {
  const m = String(Math.floor(sec / 60)).padStart(2, '0')
  const s = String(sec % 60).padStart(2, '0')
  return `${m}:${s}`
}

export function Part5Stage({
  allLibraryWords,
  wordStatus,
  reviewPhrases,
  onRecordPractice,
  onSetCompleted,
  onToggleWordReview,
  onTogglePhraseReview,
}) {
  const [savedState, setSavedState] = useState(loadPart5State)
  const [category, setCategory] = useState('all')
  const [wrongOnly, setWrongOnly] = useState(false)
  const [wrongIds, setWrongIds] = useState(loadWrongIds)
  const [finished, setFinished] = useState(false)

  const [timerActive, setTimerActive] = useState(false)
  const [secondsLeft, setSecondsLeft] = useState(TIMER_SECONDS)

  const activeSet = useMemo(
    () =>
      PART5_SETS.find((s) => s.id === savedState.activeSetId) || PART5_SETS[0],
    [savedState.activeSetId]
  )

  const viewKey = `${activeSet.id}-${category}-${wrongOnly ? 'wrong' : 'all'}`

  useEffect(() => {
    try {
      window.localStorage.setItem(WRONG_STORAGE_KEY, JSON.stringify(wrongIds))
    } catch {
      // Ignore storage errors
    }
  }, [wrongIds])

  useEffect(() => {
    try {
      window.localStorage.setItem(
        PROGRESS_STORAGE_KEY,
        JSON.stringify(savedState)
      )
    } catch {
      // Ignore storage errors
    }
  }, [savedState])

  const libraryMap = useMemo(() => {
    const map = new Map()
    for (const w of allLibraryWords || []) {
      const key = w.word.toLowerCase()
      if (!map.has(key)) map.set(key, w)
    }
    return map
  }, [allLibraryWords])

  const savedPhraseIds = useMemo(
    () =>
      new Set(
        (reviewPhrases || [])
          .filter((p) => wordStatus[p.id] === 'review')
          .map((p) => p.id)
      ),
    [reviewPhrases, wordStatus]
  )

  const questions = useMemo(() => {
    return activeSet.questions.filter((q) => {
      const matchCat = category === 'all' || q.category === category
      const matchWrong = !wrongOnly || wrongIds.includes(q.id)
      return matchCat && matchWrong
    })
  }, [activeSet, category, wrongOnly, wrongIds])

  const activeSetWrongCount = useMemo(
    () => activeSet.questions.filter((q) => wrongIds.includes(q.id)).length,
    [activeSet, wrongIds]
  )

  const storedIdx = savedState.positions[viewKey] ?? 0
  const safeIndex =
    questions.length > 0 ? Math.min(storedIdx, questions.length - 1) : 0
  const current = questions[safeIndex] || null

  const selectedIdx =
    current && savedState.answers[current.id] !== undefined
      ? savedState.answers[current.id]
      : null

  const setAnsweredCount = useMemo(
    () =>
      questions.filter((q) => savedState.answers[q.id] !== undefined).length,
    [questions, savedState.answers]
  )

  const setCorrectCount = useMemo(
    () =>
      questions.filter((q) => savedState.answers[q.id] === q.answerIndex).length,
    [questions, savedState.answers]
  )

  const setViewIndex = useCallback(
    (nextIdx) => {
      setFinished(false)
      setSavedState((prev) => ({
        ...prev,
        positions: {
          ...prev.positions,
          [viewKey]: nextIdx,
        },
      }))
    },
    [viewKey]
  )

  const switchSet = (setId) => {
    setFinished(false)
    setCategory('all')
    setWrongOnly(false)
    setTimerActive(false)
    setSecondsLeft(TIMER_SECONDS)
    setSavedState((prev) => ({
      ...prev,
      activeSetId: setId,
    }))
  }

  const resetActiveSet = useCallback(() => {
    const idsInSet = new Set(activeSet.questions.map((q) => q.id))
    setFinished(false)
    setSecondsLeft(TIMER_SECONDS)
    setTimerActive(false)
    setSavedState((prev) => {
      const nextAnswers = { ...prev.answers }
      for (const id of idsInSet) {
        delete nextAnswers[id]
      }
      const nextPositions = { ...prev.positions }
      for (const k of Object.keys(nextPositions)) {
        if (k.startsWith(`${activeSet.id}-`)) {
          nextPositions[k] = 0
        }
      }
      return {
        ...prev,
        answers: nextAnswers,
        positions: nextPositions,
      }
    })
  }, [activeSet])

  useEffect(() => {
    if (!timerActive || finished) return undefined
    const id = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          setTimerActive(false)
          return 0
        }
        return prev - 1
      })
    }, 1000)
    return () => window.clearInterval(id)
  }, [timerActive, finished])

  const handleSelect = useCallback(
    (optIdx) => {
      if (!current || selectedIdx !== null) return
      const isCorrect = optIdx === current.answerIndex

      const nextAnswers = {
        ...savedState.answers,
        [current.id]: optIdx,
      }

      setSavedState((prev) => ({
        ...prev,
        answers: {
          ...prev.answers,
          [current.id]: optIdx,
        },
      }))

      if (isCorrect) {
        setWrongIds((prev) => prev.filter((id) => id !== current.id))
      } else if (current.category !== 'pos') {
        // For non-POS questions, automatically add wrong answers to wrong list.
        // For POS questions, let the user manually decide via button.
        setWrongIds((prev) =>
          prev.includes(current.id) ? prev : [...prev, current.id]
        )
      }

      // Check if this answer completes all 30 questions in the active set
      const allDoneInSet = activeSet.questions.every(
        (q) => nextAnswers[q.id] !== undefined
      )
      if (allDoneInSet && onSetCompleted) {
        onSetCompleted(activeSet.id)
      }
      onRecordPractice(current.id)
    },
    [
      current,
      selectedIdx,
      savedState.answers,
      activeSet,
      onSetCompleted,
      onRecordPractice,
    ]
  )

  const goPrev = useCallback(() => {
    if (safeIndex <= 0) return
    setViewIndex(safeIndex - 1)
  }, [safeIndex, setViewIndex])

  const goNext = useCallback(() => {
    if (safeIndex + 1 >= questions.length) {
      setFinished(true)
      setTimerActive(false)
      return
    }
    setViewIndex(safeIndex + 1)
  }, [safeIndex, questions.length, setViewIndex])

  useEffect(() => {
    if (selectedIdx === null || finished) return undefined
    const onKeyDown = (e) => {
      if (
        e.target.tagName === 'INPUT' ||
        e.target.tagName === 'TEXTAREA' ||
        e.target.tagName === 'SELECT'
      ) {
        return
      }
      if (e.key === 'Enter') {
        e.preventDefault()
        goNext()
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [selectedIdx, finished, goNext])

  const toggleManualWrong = useCallback(() => {
    if (!current) return
    setWrongIds((prev) =>
      prev.includes(current.id)
        ? prev.filter((id) => id !== current.id)
        : [...prev, current.id]
    )
  }, [current])

  const toggleTimer = () => {
    if (!timerActive && secondsLeft === 0) {
      setSecondsLeft(TIMER_SECONDS)
    }
    setTimerActive((v) => !v)
  }

  const renderSentence = (q, answered) => {
    const parts = q.sentence.split('_______')
    if (parts.length < 2) return q.sentence
    return (
      <>
        {parts[0]}
        <span className={`part5-blank ${answered ? 'is-filled' : ''}`}>
          {answered ? q.options[q.answerIndex] : '\u00A0'}
        </span>
        {parts.slice(1).join('_______')}
      </>
    )
  }

  return (
    <section className="stage-panel" aria-label="TOEIC Part 5 單句填空">
      <div className="part5-set-switcher" role="tablist" aria-label="Part 5 回數選擇">
        {PART5_SETS.map((set) => {
          const done = set.questions.filter(
            (q) => savedState.answers[q.id] !== undefined
          ).length
          const isComplete = done === set.questions.length
          const isActive = set.id === activeSet.id
          return (
            <button
              key={set.id}
              type="button"
              role="tab"
              aria-selected={isActive}
              title={set.subtitle}
              className={`part5-set-btn ${isActive ? 'is-active' : ''} ${
                isComplete ? 'is-complete' : ''
              }`}
              onClick={() => switchSet(set.id)}
            >
              <div className="part5-set-head">
                <span className="part5-set-title">{set.label}</span>
                <span className="deck-count">
                  {done}/{set.questions.length}
                </span>
              </div>
              <span className="part5-set-sub">{set.subtitle}</span>
            </button>
          )
        })}
      </div>

      <div className="filter-bar">
        <div className="category-pills" role="group" aria-label="Part 5 考點篩選">
          {PART5_CATEGORIES.map((cat) => (
            <button
              key={cat.id}
              type="button"
              className={`pill-btn ${category === cat.id ? 'is-active' : ''}`}
              onClick={() => {
                setFinished(false)
                setCategory(cat.id)
              }}
            >
              {cat.label}
            </button>
          ))}
        </div>

        <div className="filter-actions">
          <button
            type="button"
            className={`review-toggle ${timerActive ? 'is-active' : ''}`}
            onClick={toggleTimer}
          >
            <Timer size={15} />
            {timerActive ? `計時中 ${formatTime(secondsLeft)}` : '10 分鐘計時'}
          </button>

          <button
            type="button"
            className={`review-toggle ${wrongOnly ? 'is-active' : ''}`}
            onClick={() => {
              setFinished(false)
              setWrongOnly((v) => !v)
            }}
          >
            <Bookmark size={15} />
            本回錯題 ({activeSetWrongCount})
          </button>
        </div>
      </div>

      {questions.length === 0 ? (
        <div className="empty-state">
          <p>目前這個篩選條件下沒有題目（本回沒有錯題！）。</p>
          {wrongOnly && (
            <button
              type="button"
              className="pill-btn"
              onClick={() => setWrongOnly(false)}
            >
              回到本回全部 30 題
            </button>
          )}
        </div>
      ) : finished ? (
        <div className="quiz-surface">
          <div className="part5-summary">
            <span className="tag-badge is-bsl">
              {activeSet.label} 完成
            </span>
            <h2 className="word-display">
              {setCorrectCount} / {setAnsweredCount}
            </h2>
            <p className="brand-sub">
              正確率{' '}
              {setAnsweredCount > 0
                ? Math.round((setCorrectCount / setAnsweredCount) * 100)
                : 0}
              %
              {secondsLeft < TIMER_SECONDS
                ? ` · 剩餘時間 ${formatTime(secondsLeft)}`
                : ''}
            </p>
            <div className="feedback-actions">
              <button
                type="button"
                className="primary-btn"
                onClick={resetActiveSet}
              >
                <RotateCcw size={15} />
                重設並重刷本回
              </button>
              <button
                type="button"
                className="secondary-review-btn"
                onClick={() => setViewIndex(0)}
              >
                回頭檢討本回題目
              </button>
              {activeSetWrongCount > 0 && !wrongOnly && (
                <button
                  type="button"
                  className="secondary-review-btn"
                  onClick={() => {
                    setFinished(false)
                    setWrongOnly(true)
                  }}
                >
                  <Bookmark size={15} />
                  複習本回錯題 ({activeSetWrongCount})
                </button>
              )}
            </div>
          </div>
        </div>
      ) : (
        <div className="quiz-surface">
          <div className="quiz-header">
            <div className="meta-badges">
              <span className="tag-badge is-bsl">{activeSet.label}</span>
              <span className="tag-badge">
                {safeIndex + 1} / {questions.length}
              </span>
              {selectedIdx !== null && (
                <span className="tag-badge is-level">
                  {current.categoryLabel}
                </span>
              )}
            </div>

            <div className="meta-badges">
              <span className="tag-badge">
                本回答對 {setCorrectCount} / {setAnsweredCount}
              </span>
              {selectedIdx !== null && (
                <button
                  type="button"
                  className="mini-audio-btn"
                  aria-label="朗讀完整句子"
                  onClick={() =>
                    speakEnglish(
                      current.sentence.replace(
                        '_______',
                        current.options[current.answerIndex]
                      ),
                      0.92
                    )
                  }
                >
                  <Volume2 size={15} />
                </button>
              )}
              <button
                type="button"
                className="mini-audio-btn"
                aria-label="上一題"
                disabled={safeIndex === 0}
                onClick={goPrev}
              >
                <ChevronLeft size={16} />
              </button>
              <button
                type="button"
                className="mini-audio-btn"
                aria-label="下一題"
                onClick={goNext}
              >
                <ChevronRight size={16} />
              </button>
              {setAnsweredCount > 0 && (
                <button
                  type="button"
                  className="ghost-link"
                  onClick={resetActiveSet}
                >
                  重設本回
                </button>
              )}
            </div>
          </div>

          <p className="part5-sentence">
            {renderSentence(current, selectedIdx !== null)}
          </p>

          <div className="quiz-options">
            {current.options.map((opt, optIdx) => {
              const answered = selectedIdx !== null
              const isTarget = optIdx === current.answerIndex
              const isPicked = optIdx === selectedIdx
              let stateClass = ''
              if (answered) {
                if (isTarget) stateClass = 'is-correct'
                else if (isPicked) stateClass = 'is-wrong'
                else stateClass = 'is-dimmed'
              }

              return (
                <button
                  key={opt}
                  type="button"
                  disabled={answered}
                  className={`quiz-option ${stateClass}`}
                  onClick={() => handleSelect(optIdx)}
                >
                  <span className="part5-option-label">
                    <span className="part5-letter">
                      ({OPTION_LETTERS[optIdx]})
                    </span>{' '}
                    {opt}
                  </span>
                  {answered && isTarget && <CheckCircle2 size={18} />}
                  {answered && isPicked && !isTarget && <XCircle size={18} />}
                </button>
              )
            })}
          </div>

          {selectedIdx !== null && (
            <>
              <div className="quiz-feedback">
                <div className="feedback-copy">
                  <span
                    className={`feedback-status ${
                      selectedIdx === current.answerIndex
                        ? 'is-correct'
                        : 'is-wrong'
                    }`}
                  >
                    {selectedIdx === current.answerIndex
                      ? '答對了！'
                      : `答錯了，正確答案為 (${OPTION_LETTERS[current.answerIndex]}) ${current.options[current.answerIndex]}`}
                  </span>
                  <span className="part5-translation">
                    {current.translation}
                  </span>
                  <span className="part5-explanation">
                    {current.explanation}
                  </span>
                </div>

                <div className="feedback-actions">
                  {current.category === 'pos' && (
                    <button
                      type="button"
                      className={`secondary-review-btn ${
                        wrongIds.includes(current.id) ? 'is-active' : ''
                      }`}
                      onClick={toggleManualWrong}
                    >
                      <Bookmark size={15} />
                      {wrongIds.includes(current.id)
                        ? '已加入本回錯題'
                        : '加入本回錯題'}
                    </button>
                  )}

                  <button
                    type="button"
                    className="primary-btn"
                    onClick={goNext}
                  >
                    {safeIndex + 1 >= questions.length
                      ? '查看成績 (Enter)'
                      : '下一題 (Enter)'}
                    <ArrowRight size={16} />
                  </button>
                </div>
              </div>

              {current.category === 'pos' &&
                current.optionBreakdown?.length === 4 && (
                  <div
                    className="pos-breakdown-box"
                    aria-label="各選項詞性拆解"
                  >
                    <span className="part5-pick-label">各選項詞性解析</span>
                    <div className="pos-breakdown-grid">
                      {current.options.map((opt, idx) => {
                        const info = current.optionBreakdown[idx]
                        const isAnswer = idx === current.answerIndex
                        return (
                          <div
                            key={opt}
                            className={`pos-breakdown-item ${
                              isAnswer ? 'is-answer' : ''
                            }`}
                          >
                            <div className="pos-breakdown-head">
                              <span className="part5-letter">
                                ({OPTION_LETTERS[idx]})
                              </span>
                              <span className="pos-breakdown-word">{opt}</span>
                              <span className="pos-breakdown-tag">
                                {info.pos}
                              </span>
                            </div>
                            <span className="pos-breakdown-meaning">
                              {info.meaning}
                            </span>
                          </div>
                        )
                      })}
                    </div>
                  </div>
                )}

              {(current.vocabItems?.length > 0 ||
                current.phrases?.length > 0) && (
                <div className="part5-review-box">
                  {current.vocabItems?.length > 0 && (
                    <div className="part5-pick-group">
                      <span className="part5-pick-label">
                        將本題單字加入待複習單字（若字庫未收錄會自動新創單字卡）
                      </span>
                      <div className="part5-pick-list">
                        {current.vocabItems.map((item) => {
                          const existing = libraryMap.get(
                            item.word.toLowerCase()
                          )
                          const targetId =
                            existing?.id ||
                            `custom-${item.word
                              .toLowerCase()
                              .replace(/[^a-z0-9]+/g, '-')}`
                          const isSaved = wordStatus[targetId] === 'review'
                          const fullSentence = current.sentence.replace(
                            '_______',
                            current.options[current.answerIndex]
                          )

                          return (
                            <button
                              key={item.word}
                              type="button"
                              className={`part5-pick-chip ${
                                isSaved ? 'is-saved' : ''
                              }`}
                              onClick={() =>
                                onToggleWordReview(
                                  {
                                    ...item,
                                    example: fullSentence,
                                    exampleZh: current.translation,
                                    tip: `出自 Part 5 ${activeSet.label} Q${current.number}（${current.categoryLabel}）`,
                                  },
                                  existing?.id || null
                                )
                              }
                            >
                              {isSaved ? (
                                <Check size={14} />
                              ) : (
                                <Plus size={14} />
                              )}
                              <span className="part5-pick-word">
                                {item.word}
                              </span>
                              <span className="part5-pick-meaning">
                                {item.meaning}
                              </span>
                              {!existing && (
                                <span className="part5-new-tag">新創卡片</span>
                              )}
                            </button>
                          )
                        })}
                      </div>
                    </div>
                  )}

                  {current.phrases?.length > 0 && (
                    <div className="part5-pick-group">
                      <span className="part5-pick-label">
                        將本題重點片語加入待複習片語
                      </span>
                      <div className="part5-pick-list">
                        {current.phrases.map((phr) => {
                          const isSaved = savedPhraseIds.has(phr.id)
                          return (
                            <button
                              key={phr.id}
                              type="button"
                              className={`part5-pick-chip is-phrase ${
                                isSaved ? 'is-saved' : ''
                              }`}
                              onClick={() => onTogglePhraseReview(phr)}
                            >
                              {isSaved ? (
                                <Check size={14} />
                              ) : (
                                <Plus size={14} />
                              )}
                              <span className="part5-pick-word">
                                {phr.phrase}
                              </span>
                              <span className="part5-pick-meaning">
                                {phr.meaning}
                              </span>
                            </button>
                          )
                        })}
                      </div>
                    </div>
                  )}
                </div>
              )}
            </>
          )}
        </div>
      )}
    </section>
  )
}
