import { useState, useEffect, useCallback } from 'react'
import {
  Volume2,
  Turtle,
  Flame,
  CheckCircle2,
  XCircle,
  ArrowRight,
  Bookmark,
} from 'lucide-react'
import { speakEnglish } from '../utils/speech'

const SCHEDULER_STORAGE_KEY = 'kototoeic_quiz_scheduler_v1'
const MAX_STORED_FILTERS = 25
const WRONG_MIN_GAP = 5
const WRONG_MAX_GAP = 10
const CORRECT_MIN_GAP = 21
const CORRECT_MAX_GAP = 28

function shuffle(list) {
  const copy = [...list]
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[copy[i], copy[j]] = [copy[j], copy[i]]
  }
  return copy
}

function randomInt(min, max) {
  return min + Math.floor(Math.random() * (max - min + 1))
}

function loadSchedulerMap() {
  try {
    const raw = window.localStorage.getItem(SCHEDULER_STORAGE_KEY)
    if (!raw) return {}
    const parsed = JSON.parse(raw)
    return parsed && typeof parsed === 'object' ? parsed : {}
  } catch {
    return {}
  }
}

function loadFilterSchedule(filterKey) {
  const all = loadSchedulerMap()
  const entry = all[filterKey]
  if (entry && typeof entry === 'object') {
    return {
      step: Number.isFinite(entry.step) ? entry.step : 0,
      records:
        entry.records && typeof entry.records === 'object' ? entry.records : {},
    }
  }
  return { step: 0, records: {} }
}

function saveFilterSchedule(filterKey, nextSchedule) {
  try {
    const all = loadSchedulerMap()
    all[filterKey] = {
      step: nextSchedule.step,
      records: nextSchedule.records,
      updatedAt: Date.now(),
    }
    const keys = Object.keys(all)
    if (keys.length > MAX_STORED_FILTERS) {
      keys
        .sort((a, b) => (all[a]?.updatedAt || 0) - (all[b]?.updatedAt || 0))
        .slice(0, keys.length - MAX_STORED_FILTERS)
        .forEach((k) => {
          delete all[k]
        })
    }
    window.localStorage.setItem(SCHEDULER_STORAGE_KEY, JSON.stringify(all))
  } catch {
    // Ignore storage quota errors
  }
}

function pickNextTarget(words, schedule, excludeId = null) {
  if (words.length === 0) return null
  const pool =
    words.length > 1 && excludeId
      ? words.filter((w) => w.id !== excludeId)
      : words

  const nextStep = (schedule?.step || 0) + 1
  const records = schedule?.records || {}

  // Tier 1: Wrongly answered words whose 5–10 question delay has elapsed
  const dueWrong = pool.filter((w) => {
    const rec = records[w.id]
    return rec && rec.outcome === 'wrong' && nextStep >= rec.dueStep
  })
  if (dueWrong.length > 0) {
    dueWrong.sort((a, b) => {
      const diff = (records[a.id]?.dueStep || 0) - (records[b.id]?.dueStep || 0)
      return diff !== 0 ? diff : Math.random() - 0.5
    })
    return dueWrong[0]
  }

  // Tier 2: Unseen words OR correctly answered words cooled down for 20+ questions
  const eligible = pool.filter((w) => {
    const rec = records[w.id]
    return !rec || (rec.outcome === 'correct' && nextStep >= rec.dueStep)
  })
  if (eligible.length > 0) {
    return eligible[Math.floor(Math.random() * eligible.length)]
  }

  // Tier 3: Small-pool fallback (< 21 words where all are still in cooldown)
  // Prefer wrong words that have waited at least half the pool size (min 2, max 5)
  const minSmallPoolWrongGap = Math.max(
    2,
    Math.min(WRONG_MIN_GAP, Math.floor(words.length / 2))
  )
  const fallbackWrong = pool.filter((w) => {
    const rec = records[w.id]
    return (
      rec &&
      rec.outcome === 'wrong' &&
      nextStep - rec.lastStep >= minSmallPoolWrongGap
    )
  })
  if (fallbackWrong.length > 0) {
    fallbackWrong.sort(
      (a, b) => (records[a.id]?.lastStep || 0) - (records[b.id]?.lastStep || 0)
    )
    return fallbackWrong[0]
  }

  // Otherwise pick the word asked the longest ago
  const byOldest = [...pool].sort((a, b) => {
    const diff = (records[a.id]?.lastStep || 0) - (records[b.id]?.lastStep || 0)
    return diff !== 0 ? diff : Math.random() - 0.5
  })
  return byOldest[0]
}

function buildQuestion(words, allWords, schedule, excludeId = null) {
  const target = pickNextTarget(words, schedule, excludeId)
  if (!target) return null
  const distractorPool = shuffle(
    allWords.filter((w) => w.id !== target.id)
  ).slice(0, 3)
  const options = shuffle([target, ...distractorPool])
  return { target, options }
}

export function QuizStage({
  words,
  allWords,
  filterKey,
  wordStatus = {},
  todayPracticedIds = [],
  todayPracticedPhraseIds = [],
  bestCombo,
  onRecordPractice,
  onComboUpdate,
}) {
  const [question, setQuestion] = useState(() =>
    buildQuestion(words, allWords, loadFilterSchedule(filterKey))
  )
  const [selectedId, setSelectedId] = useState(null)
  const [manualReview, setManualReview] = useState(false)
  const [countedInGoal, setCountedInGoal] = useState(true)
  const [combo, setCombo] = useState(0)
  const [sessionTotal, setSessionTotal] = useState(0)
  const [sessionCorrect, setSessionCorrect] = useState(0)

  useEffect(() => {
    setSelectedId(null)
    setManualReview(false)
    setCountedInGoal(true)
    setQuestion(buildQuestion(words, allWords, loadFilterSchedule(filterKey)))
    // Only reset the current question when the user changes category / review filter
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filterKey])

  const handleSelect = useCallback(
    (option) => {
      if (!question || selectedId !== null) return
      setSelectedId(option.id)
      const targetId = question.target.id
      const isCorrect = option.id === targetId
      setSessionTotal((n) => n + 1)

      // Update persistent spaced-cooldown schedule
      const schedule = loadFilterSchedule(filterKey)
      const nextStep = schedule.step + 1
      const gap = isCorrect
        ? randomInt(CORRECT_MIN_GAP, CORRECT_MAX_GAP)
        : randomInt(WRONG_MIN_GAP, WRONG_MAX_GAP)
      const nextSchedule = {
        step: nextStep,
        records: {
          ...schedule.records,
          [targetId]: {
            lastStep: nextStep,
            dueStep: nextStep + gap,
            outcome: isCorrect ? 'correct' : 'wrong',
          },
        },
      }
      saveFilterSchedule(filterKey, nextSchedule)

      if (isCorrect) {
        const nextCombo = combo + 1
        setCombo(nextCombo)
        setSessionCorrect((n) => n + 1)
        onComboUpdate(nextCombo)

        const alreadyMastered = wordStatus[targetId] === 'mastered'
        const alreadyPracticedToday =
          todayPracticedIds.includes(targetId) ||
          todayPracticedPhraseIds.includes(targetId)
        const shouldCountForGoal = !alreadyMastered && !alreadyPracticedToday
        setCountedInGoal(shouldCountForGoal)

        onRecordPractice(targetId, 'mastered', {
          countTowardGoal: shouldCountForGoal,
        })
      } else {
        setCombo(0)
        setCountedInGoal(false)
        onRecordPractice(targetId, 'review', { countTowardGoal: false })
      }
    },
    [
      question,
      selectedId,
      filterKey,
      combo,
      wordStatus,
      todayPracticedIds,
      todayPracticedPhraseIds,
      onComboUpdate,
      onRecordPractice,
    ]
  )

  const nextQuestion = useCallback(() => {
    setSelectedId(null)
    setManualReview(false)
    setCountedInGoal(true)
    const schedule = loadFilterSchedule(filterKey)
    setQuestion((prev) =>
      buildQuestion(words, allWords, schedule, prev?.target?.id)
    )
  }, [words, allWords, filterKey])

  const handleToggleManualReview = useCallback(() => {
    if (!question) return
    const next = !manualReview
    setManualReview(next)
    onRecordPractice(question.target.id, next ? 'review' : 'mastered', {
      countTowardGoal: false,
    })
  }, [question, manualReview, onRecordPractice])

  useEffect(() => {
    if (selectedId === null) return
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
        nextQuestion()
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [selectedId, nextQuestion])

  if (!question) {
    return (
      <div className="empty-state">
        <p>目前這個分類沒有可測驗的單字，請切換其他主題。</p>
      </div>
    )
  }

  const { target, options } = question
  const answered = selectedId !== null
  const isCorrect = selectedId === target.id

  let feedbackMessage = ''
  if (answered) {
    if (isCorrect) {
      if (manualReview) {
        feedbackMessage = '答對了！已依你的選擇加入待複習'
      } else if (countedInGoal) {
        feedbackMessage = '答對了！已加入今日學習進度'
      } else {
        feedbackMessage = '答對了！此題先前已學會，不重複計入今日目標'
      }
    } else {
      feedbackMessage = `答錯了，正確意思為「${target.meaning}」，已放入待複習（5–10 題後再出現）`
    }
  }

  return (
    <section className="stage-panel" aria-label="四選一單字測驗">
      <div className="quiz-surface">
        <div className="quiz-header">
          <div className="meta-badges">
            {target.order && (
              <span className="tag-badge is-bsl">#{target.order}</span>
            )}
            {target.bslRank && (
              <span className="tag-badge is-bsl">BSL #{target.bslRank}</span>
            )}
            {target.tier && (
              <span className="tag-badge is-level">{target.level}</span>
            )}
            <span className="tag-badge">
              本輪正確 {sessionCorrect} / {sessionTotal}
            </span>
          </div>

          <div className="quiz-combo">
            <Flame size={16} />
            <span>連擊 {combo}</span>
            <span>最高 {Math.max(bestCombo, combo)}</span>
          </div>
        </div>

        <div className="quiz-prompt">
          <h2 className="word-display">{target.word}</h2>
          <div className="word-phonetic-row">
            <span className="pos-label">{target.partOfSpeech}</span>
            {target.phonetic && <span>{target.phonetic}</span>}
          </div>
          <div className="audio-btn-group">
            <button
              type="button"
              className="audio-btn"
              onClick={() => speakEnglish(target.word)}
            >
              <Volume2 size={17} />
              聽發音作答
            </button>
            <button
              type="button"
              className="audio-btn is-slow"
              aria-label="慢速發音"
              title="慢速發音 (0.65x)"
              onClick={() => speakEnglish(target.word, 0.65)}
            >
              <Turtle size={17} />
              慢速
            </button>
          </div>
        </div>

        <div className="quiz-options">
          {options.map((opt) => {
            const isTarget = opt.id === target.id
            const isPicked = opt.id === selectedId
            let stateClass = ''
            if (answered) {
              if (isTarget) stateClass = 'is-correct'
              else if (isPicked) stateClass = 'is-wrong'
              else stateClass = 'is-dimmed'
            }

            return (
              <button
                key={opt.id}
                type="button"
                disabled={answered}
                className={`quiz-option ${stateClass}`}
                onClick={() => handleSelect(opt)}
              >
                <span>{opt.meaning}</span>
                {answered && isTarget && <CheckCircle2 size={18} />}
                {answered && isPicked && !isTarget && <XCircle size={18} />}
              </button>
            )
          })}
        </div>

        {answered && (
          <div className="quiz-feedback">
            <div className="feedback-copy">
              <span
                className={`feedback-status ${isCorrect ? 'is-correct' : 'is-wrong'}`}
              >
                {feedbackMessage}
              </span>
              <span className="example-zh">{target.example}</span>
            </div>

            <div className="feedback-actions">
              {isCorrect && (
                <button
                  type="button"
                  className={`secondary-review-btn ${manualReview ? 'is-active' : ''}`}
                  onClick={handleToggleManualReview}
                >
                  <Bookmark size={15} />
                  {manualReview ? '已加入待複習' : '加入待複習'}
                </button>
              )}

              <button
                type="button"
                className="primary-btn"
                onClick={nextQuestion}
              >
                下一題 (Enter)
                <ArrowRight size={16} />
              </button>
            </div>
          </div>
        )}
      </div>
    </section>
  )
}
