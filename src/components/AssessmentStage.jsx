import { useState, useMemo, useEffect } from 'react'
import {
  CheckCircle2,
  XCircle,
  Bookmark,
  RotateCcw,
  History,
  Languages,
  Plus,
  Check,
  Award,
  TrendingUp,
  Target,
  Clock,
  Sparkles,
  AlertCircle,
} from 'lucide-react'
import {
  ASSESSMENT_STORAGE_KEY,
  ASSESSMENT_TESTS,
} from '../data/assessmentTests'

const OPTION_LETTERS = ['A', 'B', 'C', 'D']

function buildDefaultState() {
  const byTest = {}
  for (const test of ASSESSMENT_TESTS) {
    byTest[test.id] = {
      answers: { ...(test.initialAnswers || {}) },
      wrongIds: [...(test.initialWrongIds || [])],
      date: test.date,
    }
  }
  return {
    activeTestId: ASSESSMENT_TESTS[0].id,
    byTest,
  }
}

function loadAssessmentState() {
  const defaults = buildDefaultState()
  try {
    const raw = window.localStorage.getItem(ASSESSMENT_STORAGE_KEY)
    if (!raw) return defaults
    const parsed = JSON.parse(raw)
    const mergedByTest = { ...defaults.byTest }
    if (parsed?.byTest && typeof parsed.byTest === 'object') {
      for (const test of ASSESSMENT_TESTS) {
        if (parsed.byTest[test.id]) {
          mergedByTest[test.id] = {
            answers: parsed.byTest[test.id].answers || {},
            wrongIds: Array.isArray(parsed.byTest[test.id].wrongIds)
              ? parsed.byTest[test.id].wrongIds
              : [],
            date: parsed.byTest[test.id].date || test.date,
          }
        }
      }
    }
    return {
      activeTestId: parsed?.activeTestId || defaults.activeTestId,
      byTest: mergedByTest,
    }
  } catch {
    return defaults
  }
}

export function AssessmentStage({
  allLibraryWords,
  wordStatus,
  reviewPhrases,
  onToggleWordReview,
  onTogglePhraseReview,
}) {
  const [savedState, setSavedState] = useState(loadAssessmentState)
  const [filter, setFilter] = useState('all') // 'all' | 'wrong' | 'part5' | 'part6' | 'part7' | 'report'
  const [openTranslations, setOpenTranslations] = useState({})

  useEffect(() => {
    try {
      window.localStorage.setItem(
        ASSESSMENT_STORAGE_KEY,
        JSON.stringify(savedState)
      )
    } catch {
      // Ignore storage errors
    }
  }, [savedState])

  const activeTest = useMemo(
    () =>
      ASSESSMENT_TESTS.find((t) => t.id === savedState.activeTestId) ||
      ASSESSMENT_TESTS[0],
    [savedState.activeTestId]
  )

  const testRecord = savedState.byTest[activeTest.id] || {
    answers: {},
    wrongIds: [],
    date: activeTest.date,
  }
  const answers = testRecord.answers || {}
  const wrongIds = testRecord.wrongIds || []
  const wrongSet = useMemo(() => new Set(wrongIds), [wrongIds])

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

  const stats = useMemo(() => {
    let answered = 0
    let correct = 0
    for (const q of activeTest.questions) {
      if (answers[q.id] !== undefined) {
        answered += 1
        if (answers[q.id] === q.answerIndex) {
          correct += 1
        }
      }
    }
    const total = activeTest.questions.length
    const rate = total > 0 ? Math.round((correct / total) * 100) : 0
    return { answered, correct, total, rate }
  }, [activeTest.questions, answers])

  const filteredQuestions = useMemo(() => {
    if (filter === 'report') return []
    if (filter === 'wrong') {
      return activeTest.questions.filter(
        (q) =>
          wrongSet.has(q.id) ||
          (answers[q.id] !== undefined && answers[q.id] !== q.answerIndex)
      )
    }
    if (filter === 'part5' || filter === 'part6' || filter === 'part7') {
      return activeTest.questions.filter((q) => q.part === filter)
    }
    return activeTest.questions
  }, [activeTest.questions, filter, wrongSet, answers])

  const updateCurrentTest = (updater) => {
    setSavedState((prev) => {
      const current = prev.byTest[activeTest.id] || {
        answers: {},
        wrongIds: [],
        date: activeTest.date,
      }
      return {
        ...prev,
        byTest: {
          ...prev.byTest,
          [activeTest.id]: updater(current),
        },
      }
    })
  }

  const handleSelectOption = (question, idx) => {
    if (answers[question.id] !== undefined) return
    const isCorrect = idx === question.answerIndex
    updateCurrentTest((curr) => {
      const nextWrong =
        !isCorrect && !curr.wrongIds.includes(question.id)
          ? [...curr.wrongIds, question.id]
          : curr.wrongIds
      return {
        ...curr,
        answers: { ...curr.answers, [question.id]: idx },
        wrongIds: nextWrong,
      }
    })
  }

  const handleToggleWrong = (questionId) => {
    updateCurrentTest((curr) => {
      const exists = curr.wrongIds.includes(questionId)
      return {
        ...curr,
        wrongIds: exists
          ? curr.wrongIds.filter((id) => id !== questionId)
          : [...curr.wrongIds, questionId],
      }
    })
  }

  const handleRetake = () => {
    updateCurrentTest((curr) => ({
      ...curr,
      answers: {},
    }))
    if (filter === 'report') setFilter('all')
  }

  const handleRestoreInitial = () => {
    updateCurrentTest(() => ({
      answers: { ...(activeTest.initialAnswers || {}) },
      wrongIds: [...(activeTest.initialWrongIds || [])],
      date: activeTest.date,
    }))
  }

  const togglePassageTranslation = (passageId) => {
    setOpenTranslations((prev) => ({
      ...prev,
      [passageId]: !prev[passageId],
    }))
  }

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
        example: q.sentence,
        exampleZh: q.translation,
        tip: `能力測驗第 ${q.number} 題重點單字`,
      },
      existing ? existing.id : null
    )
  }

  const shownPassages = new Set()

  return (
    <section className="assessment-stage" aria-label="多益英文能力測驗與診斷報告">
      {/* Header & Summary Card */}
      <div className="assess-header-card">
        <div className="assess-header-top">
          <div>
            <div className="assess-eyebrow">
              <Award size={14} />
              <span>能力測驗紀錄與診斷</span>
              <span className="assess-date-chip">{testRecord.date}</span>
            </div>
            <h2 className="assess-title">{activeTest.title}</h2>
            <p className="assess-subtitle">
              基準：{activeTest.baselineNote} · 目標：{activeTest.targetRange}
            </p>
          </div>

          <div className="assess-score-box">
            <div className="assess-score-num">
              {stats.correct}
              <span className="assess-score-denom">/{stats.total}</span>
            </div>
            <div className="assess-score-meta">
              答對率 {stats.rate}% · 錯題 {wrongIds.length} 題
            </div>
          </div>
        </div>

        <div className="assess-controls-row">
          <div className="assess-filter-pills" role="tablist" aria-label="題目篩選">
            <button
              type="button"
              role="tab"
              aria-selected={filter === 'all'}
              className={`pill-btn ${filter === 'all' ? 'is-active' : ''}`}
              onClick={() => setFilter('all')}
            >
              全部 {activeTest.questions.length} 題
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={filter === 'wrong'}
              className={`pill-btn ${filter === 'wrong' ? 'is-active' : ''}`}
              onClick={() => setFilter('wrong')}
            >
              只看錯題 ({wrongIds.length})
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={filter === 'part5'}
              className={`pill-btn ${filter === 'part5' ? 'is-active' : ''}`}
              onClick={() => setFilter('part5')}
            >
              Part 5 (10)
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={filter === 'part6'}
              className={`pill-btn ${filter === 'part6' ? 'is-active' : ''}`}
              onClick={() => setFilter('part6')}
            >
              Part 6 (4)
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={filter === 'part7'}
              className={`pill-btn ${filter === 'part7' ? 'is-active' : ''}`}
              onClick={() => setFilter('part7')}
            >
              Part 7 (6)
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={filter === 'report'}
              className={`pill-btn ${filter === 'report' ? 'is-active' : ''}`}
              onClick={() => setFilter('report')}
            >
              能力分析報告
            </button>
          </div>

          <div className="assess-actions">
            <button
              type="button"
              className="goal-edit-btn"
              onClick={handleRetake}
              title="清除目前作答，重新計分練習（保留錯題標記）"
            >
              <RotateCcw size={13} />
              重新作答
            </button>
            <button
              type="button"
              className="goal-edit-btn"
              onClick={handleRestoreInitial}
              title="還原 2027/01/02 原始作答紀錄與錯題"
            >
              <History size={13} />
              還原原始紀錄
            </button>
          </div>
        </div>
      </div>

      {/* Question List */}
      {filter !== 'report' && (
        <div className="assess-questions-list">
          {filteredQuestions.length === 0 ? (
            <div className="assess-empty-card">
              目前沒有符合篩選條件的錯題！
            </div>
          ) : (
            filteredQuestions.map((q) => {
              const userChoice = answers[q.id]
              const isAnswered = userChoice !== undefined
              const isCorrect = isAnswered && userChoice === q.answerIndex
              const isMarkedWrong = wrongSet.has(q.id)

              let passageBlock = null
              if (q.passageId && !shownPassages.has(q.passageId)) {
                shownPassages.add(q.passageId)
                const passage = activeTest.passages[q.passageId]
                if (passage) {
                  const showZh = Boolean(openTranslations[passage.id])
                  passageBlock = (
                    <article
                      key={`passage-${passage.id}`}
                      className="assess-passage-card"
                    >
                      <div className="assess-passage-head">
                        <div>
                          <span className="assess-part-tag">{passage.badge}</span>
                          <h3 className="assess-passage-title">{passage.title}</h3>
                        </div>
                        <button
                          type="button"
                          className={`goal-edit-btn ${showZh ? 'is-active' : ''}`}
                          onClick={() => togglePassageTranslation(passage.id)}
                        >
                          <Languages size={13} />
                          {showZh ? '隱藏翻譯' : '中文翻譯'}
                        </button>
                      </div>

                      {passage.meta && (
                        <div className="assess-passage-meta">
                          {passage.meta.map((line) => (
                            <div key={line}>{line}</div>
                          ))}
                        </div>
                      )}

                      <div className="assess-passage-body">
                        {passage.paragraphs.map((p, idx) => (
                          <p key={idx}>{p}</p>
                        ))}
                      </div>

                      {showZh && (
                        <div className="assess-passage-zh">
                          {passage.translation.split('\n').map((line, idx) =>
                            line ? <p key={idx}>{line}</p> : null
                          )}
                        </div>
                      )}
                    </article>
                  )
                }
              }

              return (
                <div key={q.id} className="assess-q-group">
                  {passageBlock}

                  <article
                    className={`assess-q-card ${
                      isAnswered
                        ? isCorrect
                          ? 'is-correct'
                          : 'is-wrong'
                        : ''
                    }`}
                  >
                    <div className="assess-q-head">
                      <div className="assess-q-meta">
                        <span className="assess-q-num">Q{q.number}</span>
                        <span className="assess-q-tag">
                          {q.part.toUpperCase()} · {q.categoryLabel}
                        </span>
                        <span className="assess-q-level">目標 {q.level}+</span>
                        {isAnswered && (
                          <span
                            className={`assess-status-badge ${
                              isCorrect ? 'is-ok' : 'is-bad'
                            }`}
                          >
                            {isCorrect ? (
                              <>
                                <CheckCircle2 size={13} />
                                答對（選 {OPTION_LETTERS[userChoice]}）
                              </>
                            ) : (
                              <>
                                <XCircle size={13} />
                                答錯（你選 {OPTION_LETTERS[userChoice]} · 正解{' '}
                                {OPTION_LETTERS[q.answerIndex]}）
                              </>
                            )}
                          </span>
                        )}
                      </div>

                      <button
                        type="button"
                        className={`assess-wrong-btn ${
                          isMarkedWrong ? 'is-active' : ''
                        }`}
                        onClick={() => handleToggleWrong(q.id)}
                      >
                        <Bookmark size={13} />
                        {isMarkedWrong ? '已收錄錯題' : '加入錯題'}
                      </button>
                    </div>

                    <p className="assess-q-sentence">{q.sentence}</p>

                    <div className="assess-options-grid">
                      {q.options.map((opt, idx) => {
                        const isThisUser = isAnswered && userChoice === idx
                        const isThisCorrect = isAnswered && idx === q.answerIndex
                        let cls = 'assess-opt-btn'
                        if (isAnswered) {
                          if (isThisCorrect) cls += ' is-correct'
                          else if (isThisUser && !isThisCorrect) cls += ' is-wrong'
                        }
                        return (
                          <button
                            key={idx}
                            type="button"
                            className={cls}
                            disabled={isAnswered}
                            onClick={() => handleSelectOption(q, idx)}
                          >
                            <span className="assess-opt-letter">
                              {OPTION_LETTERS[idx]}
                            </span>
                            <span className="assess-opt-text">{opt}</span>
                            {isThisUser && !isThisCorrect && (
                              <span className="assess-opt-tag is-bad">你的選擇</span>
                            )}
                            {isThisCorrect && (
                              <span className="assess-opt-tag is-ok">
                                {isThisUser ? '你的選擇 ✓' : '正解'}
                              </span>
                            )}
                          </button>
                        )
                      })}
                    </div>

                    {isAnswered && (
                      <div className="assess-explain-box">
                        <div className="assess-explain-zh">{q.translation}</div>
                        <p className="assess-explain-text">{q.explanation}</p>

                        {q.optionBreakdown && (
                          <div className="assess-pos-grid">
                            {q.optionBreakdown.map((ob, i) => (
                              <div
                                key={i}
                                className={`assess-pos-item ${
                                  i === q.answerIndex ? 'is-ans' : ''
                                }`}
                              >
                                <span className="assess-pos-word">
                                  ({OPTION_LETTERS[i]}) {q.options[i]}
                                </span>
                                <span className="assess-pos-meta">
                                  {ob.pos} · {ob.meaning}
                                </span>
                              </div>
                            ))}
                          </div>
                        )}

                        {((q.vocabItems && q.vocabItems.length > 0) ||
                          (q.phrases && q.phrases.length > 0)) && (
                          <div className="assess-vocab-bar">
                            <span className="assess-vocab-label">重點字彙／片語：</span>
                            {q.vocabItems?.map((v) => {
                              const saved = isVocabSaved(v.word)
                              return (
                                <button
                                  key={v.word}
                                  type="button"
                                  className={`assess-vocab-chip ${
                                    saved ? 'is-saved' : ''
                                  }`}
                                  onClick={() => handleVocabClick(v, q)}
                                >
                                  {saved ? <Check size={12} /> : <Plus size={12} />}
                                  <span>
                                    {v.word}（{v.meaning}）
                                  </span>
                                </button>
                              )
                            })}
                            {q.phrases?.map((p) => {
                              const saved = savedPhraseIds.has(p.id)
                              return (
                                <button
                                  key={p.id}
                                  type="button"
                                  className={`assess-vocab-chip ${
                                    saved ? 'is-saved' : ''
                                  }`}
                                  onClick={() => onTogglePhraseReview(p)}
                                >
                                  {saved ? <Check size={12} /> : <Plus size={12} />}
                                  <span>
                                    {p.phrase}（{p.meaning}）
                                  </span>
                                </button>
                              )
                            })}
                          </div>
                        )}
                      </div>
                    )}
                  </article>
                </div>
              )
            })
          )}
        </div>
      )}

      {/* Diagnostic Analysis Report */}
      {(filter === 'all' || filter === 'report') && activeTest.report && (
        <section className="assess-report-card" aria-label="能力測驗分析報告">
          <div className="assess-report-head">
            <div className="assess-eyebrow">
              <TrendingUp size={14} />
              <span>能力診斷分析報告</span>
            </div>
            <h3 className="assess-report-title">
              目前程度落點與藍色證書（730～855 分）備考評估
            </h3>
          </div>

          <div className="assess-kpi-grid">
            <div className="assess-kpi">
              <span className="assess-kpi-label">診斷測驗得分</span>
              <strong className="assess-kpi-value">
                {activeTest.report.summaryScore}
              </strong>
            </div>
            <div className="assess-kpi">
              <span className="assess-kpi-label">預估現階段裸考落點</span>
              <strong className="assess-kpi-value is-accent">
                {activeTest.report.estimatedScore}
              </strong>
            </div>
            <div className="assess-kpi">
              <span className="assess-kpi-label">每週穩定投入時間</span>
              <strong className="assess-kpi-value">
                {activeTest.report.studyBudget}
              </strong>
            </div>
          </div>

          <div className="assess-report-section">
            <h4 className="assess-section-heading">
              <Target size={15} />
              分項答對率統計
            </h4>
            <div className="assess-table-wrap">
              <table className="assess-table">
                <thead>
                  <tr>
                    <th>題型</th>
                    <th>得分</th>
                    <th>答對率</th>
                    <th>表現觀察</th>
                  </tr>
                </thead>
                <tbody>
                  {activeTest.report.sectionStats.map((row) => (
                    <tr key={row.label}>
                      <td>{row.label}</td>
                      <td className="is-mono">{row.score}</td>
                      <td className="is-mono">{row.rate}</td>
                      <td>{row.note}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="assess-diagnosis-grid">
            <div className="assess-diag-box is-ok">
              <h4>
                <Sparkles size={15} />
                你的優勢亮點
              </h4>
              <ul>
                {activeTest.report.strengths.map((item, idx) => (
                  <li key={idx}>{item}</li>
                ))}
              </ul>
            </div>

            <div className="assess-diag-box is-warn">
              <h4>
                <AlertCircle size={15} />
                真正的提分瓶頸
              </h4>
              <ul>
                {activeTest.report.bottlenecks.map((item, idx) => (
                  <li key={idx}>{item}</li>
                ))}
              </ul>
            </div>
          </div>

          <div className="assess-report-section">
            <h4 className="assess-section-heading">
              <Clock size={15} />
              準備時間與報考場次評估
            </h4>
            <div className="assess-table-wrap">
              <table className="assess-table">
                <thead>
                  <tr>
                    <th>目標分數區間</th>
                    <th>預估準備時間</th>
                    <th>總時數</th>
                    <th>目標配分</th>
                    <th>建議報考場次</th>
                  </tr>
                </thead>
                <tbody>
                  {activeTest.report.timelines.map((row) => (
                    <tr key={row.target}>
                      <td>
                        <strong>{row.target}</strong>
                      </td>
                      <td>{row.duration}</td>
                      <td className="is-mono">{row.hours}</td>
                      <td>{row.split}</td>
                      <td className="is-accent-text">{row.examWindow}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="assess-report-section">
            <h4 className="assess-section-heading">
              搭配 Daily TOEIC 的三階段備考路線
            </h4>
            <div className="assess-phases-grid">
              {activeTest.report.phases.map((phase, idx) => (
                <div key={phase.title} className="assess-phase-card">
                  <div className="assess-phase-num">STEP {idx + 1}</div>
                  <h5>{phase.title}</h5>
                  <p>{phase.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}
    </section>
  )
}
