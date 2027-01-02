import { useState, useMemo, useEffect, useCallback } from 'react'
import {
  CheckCircle2,
  XCircle,
  ChevronLeft,
  ChevronRight,
  RotateCcw,
  Timer,
  Languages,
  Plus,
  Check,
  Send,
  Bookmark,
} from 'lucide-react'
import { PART6_SETS } from '../data/part6Questions'

const P6_STORAGE_KEY = 'kototoeic_part6_progress_v1'
const P6_WRONG_STORAGE_KEY = 'kototoeic_part6_wrong_v1'
const OPTION_LETTERS = ['A', 'B', 'C', 'D']
const TIMER_SECONDS = 480 // 8 minutes (4 passages * 2 min)

function loadPart6WrongIds() {
  try {
    const raw = window.localStorage.getItem(P6_WRONG_STORAGE_KEY)
    const parsed = raw ? JSON.parse(raw) : []
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
}

function loadPart6State() {
  try {
    const raw = window.localStorage.getItem(P6_STORAGE_KEY)
    if (!raw) {
      return {
        activeSetId: 'p6-set-1',
        passageIndexBySet: {},
        draftAnswers: {},
        submittedPassages: {},
      }
    }
    const parsed = JSON.parse(raw)
    return {
      activeSetId: parsed.activeSetId || 'p6-set-1',
      passageIndexBySet: parsed.passageIndexBySet || {},
      draftAnswers: parsed.draftAnswers || {},
      submittedPassages: parsed.submittedPassages || {},
    }
  } catch {
    return {
      activeSetId: 'p6-set-1',
      passageIndexBySet: {},
      draftAnswers: {},
      submittedPassages: {},
    }
  }
}

function formatTime(sec) {
  const m = String(Math.floor(sec / 60)).padStart(2, '0')
  const s = String(sec % 60).padStart(2, '0')
  return `${m}:${s}`
}

export function Part6Stage({
  allLibraryWords,
  wordStatus,
  reviewPhrases,
  onRecordPractice,
  onToggleWordReview,
  onTogglePhraseReview,
}) {
  const [savedState, setSavedState] = useState(loadPart6State)
  const [wrongIds, setWrongIds] = useState(loadPart6WrongIds)
  const [wrongOnly, setWrongOnly] = useState(false)
  const [activeSlot, setActiveSlot] = useState(1)
  const [showTranslation, setShowTranslation] = useState(false)
  const [timerActive, setTimerActive] = useState(false)
  const [secondsLeft, setSecondsLeft] = useState(TIMER_SECONDS)

  useEffect(() => {
    try {
      window.localStorage.setItem(P6_STORAGE_KEY, JSON.stringify(savedState))
    } catch {
      // Ignore storage errors
    }
  }, [savedState])

  useEffect(() => {
    try {
      window.localStorage.setItem(P6_WRONG_STORAGE_KEY, JSON.stringify(wrongIds))
    } catch {
      // Ignore storage errors
    }
  }, [wrongIds])

  useEffect(() => {
    if (!timerActive) return undefined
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
  }, [timerActive])

  const activeSet = useMemo(
    () =>
      PART6_SETS.find((s) => s.id === savedState.activeSetId) || PART6_SETS[0],
    [savedState.activeSetId]
  )

  const wrongSet = useMemo(() => new Set(wrongIds), [wrongIds])

  const setWrongCount = useMemo(
    () =>
      activeSet.passages
        .flatMap((p) => p.questions)
        .filter((q) => wrongSet.has(q.id)).length,
    [activeSet.passages, wrongSet]
  )

  const visiblePassages = useMemo(() => {
    if (!wrongOnly) return activeSet.passages
    return activeSet.passages.filter((p) =>
      p.questions.some((q) => wrongSet.has(q.id))
    )
  }, [activeSet.passages, wrongOnly, wrongSet])

  const passageIdx = Math.min(
    savedState.passageIndexBySet[activeSet.id] ?? 0,
    Math.max(0, visiblePassages.length - 1)
  )
  const passage = visiblePassages[passageIdx] || null
  const isSubmitted = passage
    ? Boolean(savedState.submittedPassages[passage.id])
    : false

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

  const setPassageIndex = useCallback(
    (nextIdx) => {
      setActiveSlot(1)
      setShowTranslation(false)
      setSavedState((prev) => ({
        ...prev,
        passageIndexBySet: {
          ...prev.passageIndexBySet,
          [activeSet.id]: nextIdx,
        },
      }))
    },
    [activeSet.id]
  )

  const switchSet = (setId) => {
    setActiveSlot(1)
    setShowTranslation(false)
    setWrongOnly(false)
    setTimerActive(false)
    setSecondsLeft(TIMER_SECONDS)
    setSavedState((prev) => ({
      ...prev,
      activeSetId: setId,
    }))
  }

  const toggleManualWrong = (qId) => {
    setWrongIds((prev) =>
      prev.includes(qId) ? prev.filter((id) => id !== qId) : [...prev, qId]
    )
  }

  const handlePickOption = (qId, optIdx) => {
    if (isSubmitted) return
    setSavedState((prev) => ({
      ...prev,
      draftAnswers: {
        ...prev.draftAnswers,
        [qId]: optIdx,
      },
    }))
  }

  const allFourAnswered = passage
    ? passage.questions.every((q) => savedState.draftAnswers[q.id] !== undefined)
    : false

  const handleSubmitPassage = () => {
    if (!passage || !allFourAnswered || isSubmitted) return
    const newlyWrong = passage.questions
      .filter((q) => savedState.draftAnswers[q.id] !== q.answerIndex)
      .map((q) => q.id)
    if (newlyWrong.length > 0) {
      setWrongIds((prev) => Array.from(new Set([...prev, ...newlyWrong])))
    }
    setSavedState((prev) => ({
      ...prev,
      submittedPassages: {
        ...prev.submittedPassages,
        [passage.id]: true,
      },
    }))
    onRecordPractice(passage.id)
  }

  const resetActiveSet = () => {
    const passageIds = new Set(activeSet.passages.map((p) => p.id))
    const qIds = new Set(
      activeSet.passages.flatMap((p) => p.questions.map((q) => q.id))
    )
    setActiveSlot(1)
    setShowTranslation(false)
    setTimerActive(false)
    setSecondsLeft(TIMER_SECONDS)
    setSavedState((prev) => {
      const nextDrafts = { ...prev.draftAnswers }
      for (const id of qIds) delete nextDrafts[id]
      const nextSub = { ...prev.submittedPassages }
      for (const id of passageIds) delete nextSub[id]
      return {
        ...prev,
        draftAnswers: nextDrafts,
        submittedPassages: nextSub,
        passageIndexBySet: {
          ...prev.passageIndexBySet,
          [activeSet.id]: 0,
        },
      }
    })
  }

  const toggleTimer = () => {
    if (!timerActive && secondsLeft === 0) {
      setSecondsLeft(TIMER_SECONDS)
    }
    setTimerActive((v) => !v)
  }

  const currentQuestion = passage
    ? passage.questions.find((q) => q.slot === activeSlot) || passage.questions[0]
    : null

  const passageScore =
    passage && isSubmitted
      ? passage.questions.filter(
          (q) => savedState.draftAnswers[q.id] === q.answerIndex
        ).length
      : 0

  const renderParagraph = (text, pIdx) => {
    const parts = text.split(/(\[[1-4]\])/g)
    return (
      <p key={pIdx} className="part6-paragraph">
        {parts.map((part, i) => {
          const match = part.match(/^\[([1-4])\]$/)
          if (!match) return <span key={i}>{part}</span>
          const slotNum = Number(match[1])
          const q = passage.questions.find((item) => item.slot === slotNum)
          const picked = q ? savedState.draftAnswers[q.id] : undefined
          const isCurrentSlot = activeSlot === slotNum
          const isRight = isSubmitted && q && picked === q.answerIndex
          const isWrong = isSubmitted && q && picked !== q.answerIndex

          const hasPicked = q && picked !== undefined
          const showNumBadge = !isSubmitted

          return (
            <button
              key={i}
              type="button"
              className={`part6-slot-chip ${isCurrentSlot ? 'is-focused' : ''} ${
                isRight ? 'is-correct' : isWrong ? 'is-wrong' : ''
              } ${hasPicked && !isSubmitted ? 'is-picked' : ''}`}
              onClick={() => setActiveSlot(slotNum)}
            >
              {showNumBadge && (
                <span className="part6-slot-num">[{slotNum}]</span>
              )}
              {isSubmitted && q
                ? q.options[q.answerIndex]
                : hasPicked
                  ? ` ${q.options[picked]}`
                  : null}
            </button>
          )
        })}
      </p>
    )
  }

  return (
    <section className="stage-panel" aria-label="TOEIC Part 6 短文填空">
      <div className="part5-set-switcher part6-set-switcher" role="tablist" aria-label="Part 6 回數選擇">
        {PART6_SETS.map((set) => {
          const donePassages = set.passages.filter(
            (p) => savedState.submittedPassages[p.id]
          ).length
          const isComplete = donePassages === set.passages.length
          const isActive = set.id === activeSet.id
          return (
            <button
              key={set.id}
              type="button"
              role="tab"
              aria-selected={isActive}
              className={`part5-set-btn ${isActive ? 'is-active' : ''} ${
                isComplete ? 'is-complete' : ''
              }`}
              onClick={() => switchSet(set.id)}
            >
              <div className="part5-set-head">
                <span className="part5-set-title">{set.label}</span>
                <span className="deck-count">
                  {donePassages}/{set.passages.length} 篇
                </span>
              </div>
              <span className="part5-set-sub">{set.subtitle}</span>
            </button>
          )
        })}
      </div>

      <div className="filter-bar">
        <div className="category-pills" role="tablist" aria-label="本回短文切換">
          {visiblePassages.map((p, idx) => {
            const done = Boolean(savedState.submittedPassages[p.id])
            const pWrongCount = p.questions.filter((q) =>
              wrongSet.has(q.id)
            ).length
            return (
              <button
                key={p.id}
                type="button"
                role="tab"
                aria-selected={idx === passageIdx}
                className={`pill-btn ${idx === passageIdx ? 'is-active' : ''}`}
                onClick={() => setPassageIndex(idx)}
              >
                第 {activeSet.passages.indexOf(p) + 1} 篇 · {p.docType}
                {done ? ' ✓' : ''}
                {pWrongCount > 0 ? ` · 錯 ${pWrongCount}` : ''}
              </button>
            )
          })}
        </div>

        <div className="filter-actions">
          <button
            type="button"
            className={`review-toggle ${wrongOnly ? 'is-active' : ''}`}
            onClick={() => setWrongOnly((v) => !v)}
          >
            <Bookmark size={15} />
            只看本回錯題 ({setWrongCount})
          </button>

          <button
            type="button"
            className={`review-toggle ${timerActive ? 'is-active' : ''}`}
            onClick={toggleTimer}
          >
            <Timer size={15} />
            {timerActive ? `計時中 ${formatTime(secondsLeft)}` : '8 分鐘計時'}
          </button>

          <button
            type="button"
            className="ghost-link"
            onClick={resetActiveSet}
          >
            重設本回
          </button>
        </div>
      </div>

      {!passage ? (
        <div className="assess-empty-card">
          本回目前沒有錯題！你可以關閉「只看本回錯題」繼續練習其他篇短文。
        </div>
      ) : (
        <>
          <div className="part6-workspace">
        {/* Left: Passage */}
        <article className="part6-passage-pane">
          <div className="part6-passage-head">
            <div className="meta-badges">
              <span className="tag-badge is-bsl">
                {activeSet.label} · 第 {passageIdx + 1} 篇
              </span>
              <span className="tag-badge">{passage.docType}</span>
              {isSubmitted && (
                <span className="tag-badge is-mastered">
                  本篇答對 {passageScore} / 4
                </span>
              )}
            </div>

            {isSubmitted && (
              <button
                type="button"
                className={`goal-edit-btn ${showTranslation ? 'is-active' : ''}`}
                onClick={() => setShowTranslation((v) => !v)}
              >
                <Languages size={13} />
                {showTranslation ? '隱藏翻譯' : '整篇中譯'}
              </button>
            )}
          </div>

          <h2 className="part6-doc-title">{passage.title}</h2>

          <div className="part6-doc-body">
            {passage.paragraphs.map((para, idx) => renderParagraph(para, idx))}
          </div>

          {isSubmitted && showTranslation && (
            <div className="part6-translation-box">
              <span className="part5-pick-label">整篇中文翻譯</span>
              <p>{passage.translation}</p>
            </div>
          )}
        </article>

        {/* Right: 4-slot Question Pane */}
        <div className="part6-question-pane">
          <div className="part6-slot-tabs" role="tablist" aria-label="空格選擇">
            {passage.questions.map((q) => {
              const picked = savedState.draftAnswers[q.id]
              const right = isSubmitted && picked === q.answerIndex
              const wrong = isSubmitted && picked !== q.answerIndex
              return (
                <button
                  key={q.id}
                  type="button"
                  role="tab"
                  aria-selected={activeSlot === q.slot}
                  className={`part6-slot-tab ${
                    activeSlot === q.slot ? 'is-active' : ''
                  } ${right ? 'is-correct' : wrong ? 'is-wrong' : ''} ${
                    !isSubmitted && picked !== undefined ? 'is-filled' : ''
                  }`}
                  onClick={() => setActiveSlot(q.slot)}
                >
                  空格 [{q.slot}]
                </button>
              )
            })}
          </div>

          <div className="part6-q-meta">
            <span className="tag-badge is-bsl">空格 [{currentQuestion.slot}]</span>
            {(isSubmitted || currentQuestion.category === 'sentence') && (
              <span className="tag-badge is-level">
                {currentQuestion.categoryLabel}
              </span>
            )}
          </div>

          <div className="part6-options-col">
            {currentQuestion.options.map((opt, optIdx) => {
              const picked = savedState.draftAnswers[currentQuestion.id]
              const isPicked = picked === optIdx
              const isTarget = optIdx === currentQuestion.answerIndex

              let stateClass = ''
              if (isSubmitted) {
                if (isTarget) stateClass = 'is-correct'
                else if (isPicked) stateClass = 'is-wrong'
                else stateClass = 'is-dimmed'
              } else if (isPicked) {
                stateClass = 'is-selected'
              }

              return (
                <button
                  key={opt}
                  type="button"
                  disabled={isSubmitted}
                  className={`quiz-option part6-option ${stateClass}`}
                  onClick={() => handlePickOption(currentQuestion.id, optIdx)}
                >
                  <span className="part5-option-label">
                    <span className="part5-letter">
                      ({OPTION_LETTERS[optIdx]})
                    </span>{' '}
                    {opt}
                  </span>
                  {isSubmitted && isTarget && <CheckCircle2 size={17} />}
                  {isSubmitted && isPicked && !isTarget && <XCircle size={17} />}
                </button>
              )
            })}
          </div>

          {!isSubmitted ? (
            <div className="part6-submit-row">
              <div className="part6-slot-nav">
                <button
                  type="button"
                  className="mini-audio-btn"
                  aria-label="上一格"
                  disabled={activeSlot === 1}
                  onClick={() => setActiveSlot((s) => Math.max(1, s - 1))}
                >
                  <ChevronLeft size={16} />
                </button>
                <button
                  type="button"
                  className="mini-audio-btn"
                  aria-label="下一格"
                  disabled={activeSlot === 4}
                  onClick={() => setActiveSlot((s) => Math.min(4, s + 1))}
                >
                  <ChevronRight size={16} />
                </button>
              </div>

              <button
                type="button"
                className="primary-btn"
                disabled={!allFourAnswered}
                onClick={handleSubmitPassage}
              >
                <Send size={15} />
                {allFourAnswered
                  ? '交卷對答案'
                  : `已填 ${
                      passage.questions.filter(
                        (q) => savedState.draftAnswers[q.id] !== undefined
                      ).length
                    }/4 格`}
              </button>
            </div>
          ) : (
            <div className="part6-explanation-panel">
              <div className="assess-q-head">
                <span
                  className={`feedback-status ${
                    savedState.draftAnswers[currentQuestion.id] ===
                    currentQuestion.answerIndex
                      ? 'is-correct'
                      : 'is-wrong'
                  }`}
                >
                  {savedState.draftAnswers[currentQuestion.id] ===
                  currentQuestion.answerIndex
                    ? `空格 [${currentQuestion.slot}] 答對了！`
                    : `空格 [${currentQuestion.slot}] 正確答案為 (${
                        OPTION_LETTERS[currentQuestion.answerIndex]
                      })`}
                </span>
                <button
                  type="button"
                  className={`assess-wrong-btn ${
                    wrongSet.has(currentQuestion.id) ? 'is-active' : ''
                  }`}
                  onClick={() => toggleManualWrong(currentQuestion.id)}
                >
                  <Bookmark size={13} />
                  {wrongSet.has(currentQuestion.id)
                    ? '已收錄本回錯題'
                    : '加入本回錯題'}
                </button>
              </div>
              <p className="part5-explanation">{currentQuestion.explanation}</p>

              {currentQuestion.category === 'sentence' &&
                currentQuestion.optionTranslations?.length === 4 && (
                  <div
                    className="sentence-trans-box"
                    aria-label="四個選項句子翻譯"
                  >
                    <span className="part5-pick-label">各選項中文翻譯</span>
                    <div className="sentence-trans-list">
                      {currentQuestion.optionTranslations.map((zh, idx) => (
                        <div
                          key={idx}
                          className={`sentence-trans-row ${
                            idx === currentQuestion.answerIndex
                              ? 'is-answer'
                              : ''
                          }`}
                        >
                          <span className="part5-letter">
                            ({OPTION_LETTERS[idx]})
                          </span>
                          <span className="sentence-trans-text">{zh}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

              {currentQuestion.category === 'pos' &&
                currentQuestion.optionBreakdown?.length === 4 && (
                  <div className="pos-breakdown-grid">
                    {currentQuestion.options.map((opt, idx) => {
                      const info = currentQuestion.optionBreakdown[idx]
                      return (
                        <div
                          key={opt}
                          className={`pos-breakdown-item ${
                            idx === currentQuestion.answerIndex
                              ? 'is-answer'
                              : ''
                          }`}
                        >
                          <div className="pos-breakdown-head">
                            <span className="part5-letter">
                              ({OPTION_LETTERS[idx]})
                            </span>
                            <span className="pos-breakdown-word">{opt}</span>
                            <span className="pos-breakdown-tag">{info.pos}</span>
                          </div>
                          <span className="pos-breakdown-meaning">
                            {info.meaning}
                          </span>
                        </div>
                      )
                    })}
                  </div>
                )}

              <div className="part6-submit-row">
                <button
                  type="button"
                  className="secondary-review-btn"
                  disabled={passageIdx === 0}
                  onClick={() => setPassageIndex(passageIdx - 1)}
                >
                  <ChevronLeft size={15} />
                  上一篇
                </button>
                {passageIdx + 1 < activeSet.passages.length ? (
                  <button
                    type="button"
                    className="primary-btn"
                    onClick={() => setPassageIndex(passageIdx + 1)}
                  >
                    下一篇
                    <ChevronRight size={15} />
                  </button>
                ) : (
                  <button
                    type="button"
                    className="secondary-review-btn"
                    onClick={resetActiveSet}
                  >
                    <RotateCcw size={15} />
                    重刷本回
                  </button>
                )}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Review Picker for Passage Vocab & Phrases after submission */}
      {isSubmitted &&
        (passage.vocabItems?.length > 0 || passage.phrases?.length > 0) && (
          <div className="part5-review-box">
            {passage.vocabItems?.length > 0 && (
              <div className="part5-pick-group">
                <span className="part5-pick-label">
                  將本篇重點單字加入待複習單字（若字庫未收錄會自動新創單字卡）
                </span>
                <div className="part5-pick-list">
                  {passage.vocabItems.map((item) => {
                    const existing = libraryMap.get(item.word.toLowerCase())
                    const targetId =
                      existing?.id ||
                      `custom-${item.word
                        .toLowerCase()
                        .replace(/[^a-z0-9]+/g, '-')}`
                    const isSaved = wordStatus[targetId] === 'review'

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
                              example: passage.title,
                              exampleZh: passage.docType,
                              tip: `出自 Part 6 ${activeSet.label} 第 ${passageIdx + 1} 篇`,
                            },
                            existing?.id || null
                          )
                        }
                      >
                        {isSaved ? <Check size={14} /> : <Plus size={14} />}
                        <span className="part5-pick-word">{item.word}</span>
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

            {passage.phrases?.length > 0 && (
              <div className="part5-pick-group">
                <span className="part5-pick-label">
                  將本篇重點片語加入待複習片語
                </span>
                <div className="part5-pick-list">
                  {passage.phrases.map((phr) => {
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
                        {isSaved ? <Check size={14} /> : <Plus size={14} />}
                        <span className="part5-pick-word">{phr.phrase}</span>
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
    </section>
  )
}
