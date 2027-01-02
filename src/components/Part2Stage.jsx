import { useState, useMemo, useEffect, useRef, useCallback } from 'react'
import {
  Play,
  Square,
  Volume2,
  ChevronLeft,
  ChevronRight,
  RotateCcw,
  Bookmark,
  CheckCircle2,
  XCircle,
  Eye,
  EyeOff,
  Plus,
  Check,
  Headphones,
} from 'lucide-react'
import {
  PART2_SETS,
  PART2_ACCENTS,
  PART2_STORAGE_KEY,
} from '../data/part2Questions'
import { speakEnglish } from '../utils/speech'

const OPTION_LETTERS = ['A', 'B', 'C']
const PLAYBACK_RATES = [0.85, 1.0, 1.15]
const ACCENT_FLAGS = {
  US: '🇺🇸',
  UK: '🇬🇧',
  AU: '🇦🇺',
  CA: '🇨🇦',
}

function loadPart2State() {
  try {
    const raw = window.localStorage.getItem(PART2_STORAGE_KEY)
    if (!raw) {
      return {
        activeSetId: PART2_SETS[0].id,
        answers: {},
        wrongIds: [],
        positions: {},
      }
    }
    const parsed = JSON.parse(raw)
    return {
      activeSetId: parsed.activeSetId || PART2_SETS[0].id,
      answers: parsed.answers || {},
      wrongIds: Array.isArray(parsed.wrongIds) ? parsed.wrongIds : [],
      positions: parsed.positions || {},
    }
  } catch {
    return {
      activeSetId: PART2_SETS[0].id,
      answers: {},
      wrongIds: [],
      positions: {},
    }
  }
}

export function Part2Stage({
  allLibraryWords,
  wordStatus,
  onRecordPractice,
  onToggleWordReview,
}) {
  const [savedState, setSavedState] = useState(loadPart2State)
  const [accentFilter, setAccentFilter] = useState('all')
  const [wrongOnly, setWrongOnly] = useState(false)
  const [playbackRate, setPlaybackRate] = useState(1.0)
  const [peekText, setPeekText] = useState(false)
  const [playingStep, setPlayingStep] = useState(null) // null | 'prompt' | 'a' | 'b' | 'c'
  const [isSequencePlaying, setIsSequencePlaying] = useState(false)

  const audioRef = useRef(null)
  const pauseTimerRef = useRef(null)
  const playTokenRef = useRef(0)

  useEffect(() => {
    try {
      window.localStorage.setItem(PART2_STORAGE_KEY, JSON.stringify(savedState))
    } catch {
      // Ignore storage errors
    }
  }, [savedState])

  const activeSet = useMemo(
    () =>
      PART2_SETS.find((s) => s.id === savedState.activeSetId) || PART2_SETS[0],
    [savedState.activeSetId]
  )

  const wrongSet = useMemo(
    () => new Set(savedState.wrongIds || []),
    [savedState.wrongIds]
  )

  const libraryMap = useMemo(() => {
    const map = new Map()
    for (const w of allLibraryWords || []) {
      const key = w.word.toLowerCase()
      if (!map.has(key)) map.set(key, w)
    }
    return map
  }, [allLibraryWords])

  const questions = useMemo(() => {
    return activeSet.questions.filter((q) => {
      if (accentFilter !== 'all' && q.accent !== accentFilter) return false
      if (wrongOnly && !wrongSet.has(q.id)) return false
      return true
    })
  }, [activeSet.questions, accentFilter, wrongOnly, wrongSet])

  const viewKey = `${activeSet.id}-${accentFilter}-${wrongOnly ? 'wrong' : 'all'}`
  const rawIdx = savedState.positions[viewKey] ?? 0
  const currentIdx = Math.min(rawIdx, Math.max(0, questions.length - 1))
  const currentQ = questions[currentIdx] || null

  const setCurrentIdx = useCallback(
    (nextIdx) => {
      setSavedState((prev) => ({
        ...prev,
        positions: { ...prev.positions, [viewKey]: nextIdx },
      }))
    },
    [viewKey]
  )

  const stopAudio = useCallback(() => {
    playTokenRef.current += 1
    if (pauseTimerRef.current) {
      window.clearTimeout(pauseTimerRef.current)
      pauseTimerRef.current = null
    }
    if (audioRef.current) {
      audioRef.current.pause()
      audioRef.current.src = ''
      audioRef.current = null
    }
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel()
    }
    setPlayingStep(null)
    setIsSequencePlaying(false)
  }, [])

  useEffect(() => {
    return () => stopAudio()
  }, [stopAudio])

  useEffect(() => {
    stopAudio()
    setPeekText(false)
  }, [currentQ?.id, stopAudio])

  const getClipUrl = useCallback(
    (q, part) => `${import.meta.env.BASE_URL}${activeSet.audioDir}/${q.id}_${part}.mp3`,
    [activeSet.audioDir]
  )

  const playClipPromise = useCallback(
    (url, fallbackText, rate, token) =>
      new Promise((resolve) => {
        if (playTokenRef.current !== token) {
          resolve(false)
          return
        }
        const audio = new Audio(url)
        audio.playbackRate = rate
        audioRef.current = audio

        const finish = (ok) => {
          if (audioRef.current === audio) {
            audioRef.current = null
          }
          resolve(ok)
        }

        audio.onended = () => finish(true)
        audio.onerror = () => {
          if (playTokenRef.current !== token) {
            finish(false)
            return
          }
          speakEnglish(fallbackText, rate)
          finish(true)
        }

        audio.play().catch(() => {
          if (playTokenRef.current !== token) {
            finish(false)
            return
          }
          speakEnglish(fallbackText, rate)
          finish(true)
        })
      }),
    []
  )

  const playSingleClip = useCallback(
    async (q, part, fallbackText) => {
      stopAudio()
      const token = playTokenRef.current
      setPlayingStep(part)
      await playClipPromise(getClipUrl(q, part), fallbackText, playbackRate, token)
      if (playTokenRef.current === token) {
        setPlayingStep(null)
      }
    },
    [stopAudio, playClipPromise, getClipUrl, playbackRate]
  )

  const playFullQuestion = useCallback(
    async (q) => {
      if (!q) return
      if (isSequencePlaying) {
        stopAudio()
        return
      }
      stopAudio()
      const token = playTokenRef.current
      setIsSequencePlaying(true)

      const sequence = [
        { part: 'prompt', text: q.prompt, pauseMs: 850 },
        { part: 'a', text: `A. ${q.options[0]}`, pauseMs: 650 },
        { part: 'b', text: `B. ${q.options[1]}`, pauseMs: 650 },
        { part: 'c', text: `C. ${q.options[2]}`, pauseMs: 0 },
      ]

      for (const item of sequence) {
        if (playTokenRef.current !== token) return
        setPlayingStep(item.part)
        await playClipPromise(
          getClipUrl(q, item.part),
          item.text,
          playbackRate,
          token
        )
        if (playTokenRef.current !== token) return
        if (item.pauseMs > 0) {
          await new Promise((res) => {
            pauseTimerRef.current = window.setTimeout(res, item.pauseMs)
          })
        }
      }

      if (playTokenRef.current === token) {
        setPlayingStep(null)
        setIsSequencePlaying(false)
      }
    },
    [isSequencePlaying, stopAudio, playClipPromise, getClipUrl, playbackRate]
  )

  const userChoice = currentQ ? savedState.answers[currentQ.id] : undefined
  const isAnswered = userChoice !== undefined
  const isCorrect = isAnswered && userChoice === currentQ?.answerIndex
  const isMarkedWrong = currentQ ? wrongSet.has(currentQ.id) : false

  const handleSelectOption = useCallback(
    (idx) => {
      if (!currentQ || isAnswered) return
      stopAudio()
      const right = idx === currentQ.answerIndex
      setSavedState((prev) => {
        const nextWrong =
          !right && !prev.wrongIds.includes(currentQ.id)
            ? [...prev.wrongIds, currentQ.id]
            : prev.wrongIds
        return {
          ...prev,
          answers: { ...prev.answers, [currentQ.id]: idx },
          wrongIds: nextWrong,
        }
      })
      onRecordPractice?.(currentQ.id, right ? 'mastered' : 'review')
    },
    [currentQ, isAnswered, stopAudio, onRecordPractice]
  )

  const handleToggleWrong = () => {
    if (!currentQ) return
    setSavedState((prev) => {
      const exists = prev.wrongIds.includes(currentQ.id)
      return {
        ...prev,
        wrongIds: exists
          ? prev.wrongIds.filter((id) => id !== currentQ.id)
          : [...prev.wrongIds, currentQ.id],
      }
    })
  }

  const handleSwitchSet = (nextSetId) => {
    stopAudio()
    setSavedState((prev) => ({
      ...prev,
      activeSetId: nextSetId,
    }))
  }

  const handleResetSet = () => {
    stopAudio()
    setSavedState((prev) => {
      const nextAnswers = { ...prev.answers }
      for (const q of activeSet.questions) {
        delete nextAnswers[q.id]
      }
      return {
        ...prev,
        answers: nextAnswers,
        positions: { ...prev.positions, [viewKey]: 0 },
      }
    })
  }

  // Keyboard shortcuts: Space = play/stop, 1/2/3 or A/B/C = answer, Arrows = prev/next
  useEffect(() => {
    const onKeyDown = (e) => {
      if (
        e.target &&
        ['INPUT', 'TEXTAREA', 'SELECT'].includes(e.target.tagName)
      ) {
        return
      }
      if (!currentQ) return

      if (e.code === 'Space') {
        e.preventDefault()
        playFullQuestion(currentQ)
      } else if (e.key === 'ArrowLeft' && currentIdx > 0) {
        e.preventDefault()
        setCurrentIdx(currentIdx - 1)
      } else if (e.key === 'ArrowRight' && currentIdx < questions.length - 1) {
        e.preventDefault()
        setCurrentIdx(currentIdx + 1)
      } else if (!isAnswered) {
        const k = e.key.toLowerCase()
        if (k === '1' || k === 'a') handleSelectOption(0)
        else if (k === '2' || k === 'b') handleSelectOption(1)
        else if (k === '3' || k === 'c') handleSelectOption(2)
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [
    currentQ,
    currentIdx,
    questions.length,
    isAnswered,
    playFullQuestion,
    setCurrentIdx,
    handleSelectOption,
  ])

  const setWrongCount = useMemo(
    () => activeSet.questions.filter((q) => wrongSet.has(q.id)).length,
    [activeSet.questions, wrongSet]
  )

  const setStats = useMemo(() => {
    let answered = 0
    let correct = 0
    for (const q of activeSet.questions) {
      if (savedState.answers[q.id] !== undefined) {
        answered += 1
        if (savedState.answers[q.id] === q.answerIndex) correct += 1
      }
    }
    return { answered, correct, total: activeSet.questions.length }
  }, [activeSet.questions, savedState.answers])

  const isVocabSaved = (wordText) => {
    const existing = libraryMap.get(wordText.toLowerCase())
    if (existing) return wordStatus[existing.id] === 'review'
    const customId = `custom-${wordText.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`
    return wordStatus[customId] === 'review'
  }

  const handleVocabClick = (item, q) => {
    const existing = libraryMap.get(item.word.toLowerCase())
    onToggleWordReview(
      {
        word: item.word,
        partOfSpeech: item.partOfSpeech,
        meaning: item.meaning,
        example: q.prompt,
        exampleZh: q.promptZh,
        tip: `Part 2 第 ${q.number} 題聽力重點字彙`,
      },
      existing ? existing.id : null
    )
  }

  return (
    <section className="part2-stage" aria-label="Part 2 聽力應答問題練習">
      {/* Header Toolbar */}
      <div className="part2-header-card">
        <div className="part2-header-top">
          <div>
            <div className="assess-eyebrow">
              <Headphones size={14} />
              <span>Part 2 應答問題 · 真考場盲聽 ＋ 跟讀精聽</span>
            </div>
            <h2 className="assess-title">
              {activeSet.label}：{activeSet.subtitle}
            </h2>
          </div>

          <div className="part2-stats-pill">
            <span>
              進度 <strong>{setStats.answered}/{setStats.total}</strong>
            </span>
            <span>·</span>
            <span>
              答對 <strong>{setStats.correct}</strong> 題
            </span>
          </div>
        </div>

        {/* Set Switcher */}
        <div className="part2-set-switcher" role="tablist" aria-label="Part 2 回數選擇">
          {PART2_SETS.map((set) => {
            const doneCount = set.questions.filter(
              (q) => savedState.answers[q.id] !== undefined
            ).length
            const isSelected = set.id === activeSet.id
            return (
              <button
                key={set.id}
                type="button"
                role="tab"
                aria-selected={isSelected}
                className={`part2-set-btn ${isSelected ? 'is-active' : ''}`}
                onClick={() => handleSwitchSet(set.id)}
              >
                <span className="part2-set-label">{set.label}</span>
                <span className="part2-set-count">
                  {doneCount}/{set.questions.length}
                </span>
              </button>
            )
          })}
        </div>

        <div className="part2-controls-row">
          <div className="assess-filter-pills" role="group" aria-label="口音篩選">
            {PART2_ACCENTS.map((acc) => (
              <button
                key={acc.id}
                type="button"
                className={`pill-btn ${accentFilter === acc.id ? 'is-active' : ''}`}
                onClick={() => setAccentFilter(acc.id)}
              >
                {acc.label}
              </button>
            ))}
            <button
              type="button"
              className={`pill-btn ${wrongOnly ? 'is-active' : ''}`}
              onClick={() => setWrongOnly((v) => !v)}
            >
              只看本回錯題 ({setWrongCount})
            </button>
          </div>

          <div className="part2-speed-group" role="group" aria-label="播放語速">
            <span className="part2-speed-label">語速</span>
            {PLAYBACK_RATES.map((rate) => (
              <button
                key={rate}
                type="button"
                className={`part2-rate-btn ${playbackRate === rate ? 'is-active' : ''}`}
                onClick={() => setPlaybackRate(rate)}
              >
                {rate}x
              </button>
            ))}
            <button
              type="button"
              className="goal-edit-btn"
              onClick={handleResetSet}
              title="重設本回作答進度（保留錯題本）"
            >
              <RotateCcw size={13} />
              重設本回
            </button>
          </div>
        </div>

        {/* Question number strip */}
        {questions.length > 0 && (
          <div className="part2-num-strip" aria-label="題號導覽">
            {questions.map((q, idx) => {
              const ans = savedState.answers[q.id]
              const done = ans !== undefined
              const ok = done && ans === q.answerIndex
              return (
                <button
                  key={q.id}
                  type="button"
                  className={`part2-num-btn ${idx === currentIdx ? 'is-active' : ''} ${
                    done ? (ok ? 'is-ok' : 'is-bad') : ''
                  }`}
                  onClick={() => setCurrentIdx(idx)}
                >
                  {q.number}
                </button>
              )
            })}
          </div>
        )}
      </div>

      {/* Main Practice Card */}
      {!currentQ ? (
        <div className="assess-empty-card">
          目前沒有符合篩選條件的題目（錯題本為空或該口音無題目）。
        </div>
      ) : (
        <article className="part2-main-card">
          <div className="assess-q-head">
            <div className="assess-q-meta">
              <span className="assess-q-num">Q{currentQ.number}</span>
              {isAnswered ? (
                <>
                  <span className="assess-q-tag">
                    {ACCENT_FLAGS[currentQ.accent]} {currentQ.accentLabel}
                  </span>
                  <span className="assess-q-level">
                    {currentQ.questionTypeLabel}
                  </span>
                  <span
                    className={`assess-status-badge ${
                      isCorrect ? 'is-ok' : 'is-bad'
                    }`}
                  >
                    {isCorrect ? (
                      <>
                        <CheckCircle2 size={13} />
                        答對
                      </>
                    ) : (
                      <>
                        <XCircle size={13} />
                        答錯（正解 {OPTION_LETTERS[currentQ.answerIndex]}）
                      </>
                    )}
                  </span>
                </>
              ) : (
                <span className="assess-q-tag">盲聽模式 · 作答後揭曉口音與逐字稿</span>
              )}
            </div>

            <div className="part2-card-actions">
              {!isAnswered && (
                <button
                  type="button"
                  className={`goal-edit-btn ${peekText ? 'is-active' : ''}`}
                  onClick={() => setPeekText((v) => !v)}
                >
                  {peekText ? <EyeOff size={13} /> : <Eye size={13} />}
                  {peekText ? '隱藏文字' : '偷看題目'}
                </button>
              )}
              <button
                type="button"
                className={`assess-wrong-btn ${isMarkedWrong ? 'is-active' : ''}`}
                onClick={handleToggleWrong}
              >
                <Bookmark size={13} />
                {isMarkedWrong ? '已收錄錯題' : '加入錯題'}
              </button>
            </div>
          </div>

          {/* Audio Player Bar */}
          <div className="part2-player-box">
            <button
              type="button"
              className={`part2-play-btn ${isSequencePlaying ? 'is-playing' : ''}`}
              onClick={() => playFullQuestion(currentQ)}
            >
              {isSequencePlaying ? <Square size={16} /> : <Play size={16} />}
              <span>
                {isSequencePlaying
                  ? '停止播放'
                  : '播放整題（題目 → A → B → C）'}
              </span>
            </button>

            <div className="part2-step-indicators" aria-label="目前播放段落">
              {[
                { key: 'prompt', label: '題目' },
                { key: 'a', label: '(A)' },
                { key: 'b', label: '(B)' },
                { key: 'c', label: '(C)' },
              ].map((step) => (
                <span
                  key={step.key}
                  className={`part2-step-chip ${
                    playingStep === step.key ? 'is-now' : ''
                  }`}
                >
                  {step.label}
                </span>
              ))}
            </div>
          </div>

          {/* Prompt Transcript (hidden in blind mode until answered or peeked) */}
          {(isAnswered || peekText) && (
            <div className="part2-transcript-prompt">
              <div className="part2-line-row">
                <div className="part2-line-text">
                  <div className="part2-en-line">{currentQ.prompt}</div>
                  {isAnswered && (
                    <div className="part2-zh-line">{currentQ.promptZh}</div>
                  )}
                </div>
                <button
                  type="button"
                  className={`part2-replay-btn ${
                    playingStep === 'prompt' ? 'is-now' : ''
                  }`}
                  onClick={() =>
                    playSingleClip(currentQ, 'prompt', currentQ.prompt)
                  }
                  title="單句重播題目（Shadowing 跟讀）"
                >
                  <Volume2 size={14} />
                  重播題目
                </button>
              </div>
            </div>
          )}

          {/* 3 Options (A / B / C) */}
          <div className="part2-options-col">
            {OPTION_LETTERS.map((letter, idx) => {
              const partKey = letter.toLowerCase()
              const isThisUser = isAnswered && userChoice === idx
              const isThisCorrect = isAnswered && idx === currentQ.answerIndex
              let cls = 'part2-opt-row'
              if (isAnswered) {
                if (isThisCorrect) cls += ' is-correct'
                else if (isThisUser && !isThisCorrect) cls += ' is-wrong'
              }

              return (
                <div key={letter} className={cls}>
                  <button
                    type="button"
                    className="part2-opt-main"
                    disabled={isAnswered}
                    onClick={() => handleSelectOption(idx)}
                  >
                    <span className="assess-opt-letter">{letter}</span>
                    <div className="part2-opt-content">
                      {isAnswered || peekText ? (
                        <>
                          <div className="part2-opt-en">
                            {currentQ.options[idx]}
                          </div>
                          {isAnswered && (
                            <div className="part2-opt-zh">
                              {currentQ.optionsZh[idx]}
                            </div>
                          )}
                        </>
                      ) : (
                        <div className="part2-opt-blind">
                          選項 ({letter}) · 盲聽作答
                        </div>
                      )}
                    </div>
                    {isThisUser && !isThisCorrect && (
                      <span className="assess-opt-tag is-bad">你的選擇</span>
                    )}
                    {isThisCorrect && (
                      <span className="assess-opt-tag is-ok">
                        {isThisUser ? '答對 ✓' : '正解'}
                      </span>
                    )}
                  </button>

                  {isAnswered && (
                    <button
                      type="button"
                      className={`part2-replay-btn ${
                        playingStep === partKey ? 'is-now' : ''
                      }`}
                      onClick={() =>
                        playSingleClip(
                          currentQ,
                          partKey,
                          `${letter}. ${currentQ.options[idx]}`
                        )
                      }
                      title={`單句重播選項 (${letter})`}
                    >
                      <Volume2 size={14} />
                      跟讀
                    </button>
                  )}
                </div>
              )
            })}
          </div>

          {/* Explanation & Vocab */}
          {isAnswered && (
            <div className="assess-explain-box">
              <p className="assess-explain-text">{currentQ.explanation}</p>
              {currentQ.vocabItems && currentQ.vocabItems.length > 0 && (
                <div className="assess-vocab-bar">
                  <span className="assess-vocab-label">重點字彙：</span>
                  {currentQ.vocabItems.map((v) => {
                    const saved = isVocabSaved(v.word)
                    return (
                      <button
                        key={v.word}
                        type="button"
                        className={`assess-vocab-chip ${saved ? 'is-saved' : ''}`}
                        onClick={() => handleVocabClick(v, currentQ)}
                      >
                        {saved ? <Check size={12} /> : <Plus size={12} />}
                        <span>
                          {v.word}（{v.meaning}）
                        </span>
                      </button>
                    )
                  })}
                </div>
              )}
            </div>
          )}

          {/* Footer Navigation */}
          <div className="part2-footer-nav">
            <button
              type="button"
              className="goal-edit-btn"
              disabled={currentIdx === 0}
              onClick={() => setCurrentIdx(currentIdx - 1)}
            >
              <ChevronLeft size={15} />
              上一題
            </button>

            <span className="part2-kbd-hint">
              快捷鍵：空白鍵播放 · 1/2/3（或 A/B/C）作答 · ← / → 切題
            </span>

            <button
              type="button"
              className="goal-edit-btn"
              disabled={currentIdx >= questions.length - 1}
              onClick={() => setCurrentIdx(currentIdx + 1)}
            >
              下一題
              <ChevronRight size={15} />
            </button>
          </div>
        </article>
      )}
    </section>
  )
}
