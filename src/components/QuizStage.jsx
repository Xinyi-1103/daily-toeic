import { useState, useEffect, useCallback } from 'react'
import {
  Volume2,
  Flame,
  CheckCircle2,
  XCircle,
  ArrowRight,
  Bookmark,
} from 'lucide-react'
import { speakEnglish } from '../utils/speech'

function shuffle(list) {
  const copy = [...list]
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[copy[i], copy[j]] = [copy[j], copy[i]]
  }
  return copy
}

function buildQuestion(words, allWords, excludeId = null) {
  if (words.length === 0) return null
  const candidates =
    words.length > 1 && excludeId
      ? words.filter((w) => w.id !== excludeId)
      : words
  const target = candidates[Math.floor(Math.random() * candidates.length)]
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
  bestCombo,
  onRecordPractice,
  onComboUpdate,
}) {
  const [question, setQuestion] = useState(() => buildQuestion(words, allWords))
  const [selectedId, setSelectedId] = useState(null)
  const [manualReview, setManualReview] = useState(false)
  const [combo, setCombo] = useState(0)
  const [sessionTotal, setSessionTotal] = useState(0)
  const [sessionCorrect, setSessionCorrect] = useState(0)

  useEffect(() => {
    setSelectedId(null)
    setManualReview(false)
    setQuestion(buildQuestion(words, allWords))
    // Only reset the current question when the user changes category / review filter
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filterKey])

  const handleSelect = useCallback(
    (option) => {
      if (!question || selectedId !== null) return
      setSelectedId(option.id)
      const isCorrect = option.id === question.target.id
      setSessionTotal((n) => n + 1)

      if (isCorrect) {
        const nextCombo = combo + 1
        setCombo(nextCombo)
        setSessionCorrect((n) => n + 1)
        onComboUpdate(nextCombo)
        onRecordPractice(question.target.id, 'mastered')
      } else {
        setCombo(0)
        onRecordPractice(question.target.id, 'review')
      }
    },
    [question, selectedId, combo, onComboUpdate, onRecordPractice]
  )

  const nextQuestion = useCallback(() => {
    setSelectedId(null)
    setManualReview(false)
    setQuestion((prev) => buildQuestion(words, allWords, prev?.target?.id))
  }, [words, allWords])

  const handleToggleManualReview = useCallback(() => {
    if (!question) return
    const next = !manualReview
    setManualReview(next)
    onRecordPractice(question.target.id, next ? 'review' : 'mastered')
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
          <button
            type="button"
            className="audio-btn"
            onClick={() => speakEnglish(target.word)}
          >
            <Volume2 size={17} />
            聽發音作答
          </button>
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
                {isCorrect
                  ? manualReview
                    ? '答對了！已依你的選擇加入待複習'
                    : '答對了！已加入今日學習進度'
                  : `答錯了，正確意思為「${target.meaning}」，已自動放入待複習`}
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
