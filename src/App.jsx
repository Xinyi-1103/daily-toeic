import { useState, useMemo, useEffect, useRef } from 'react'
import {
  BookOpen,
  Layers,
  Zap,
  List,
  Bookmark,
  CheckCircle2,
  SlidersHorizontal,
  FileText,
  BookText,
  Shuffle,
  RefreshCw,
  ClipboardCheck,
  Headphones,
} from 'lucide-react'
import {
  VOCAB_DECKS,
  VOCAB_SOURCE_META,
  TOTAL_UNIQUE_WORDS,
  ALL_PHRASE_ITEMS,
  matchesDeckFilter,
  getDeckUnits,
} from './data/toeicWords'
import { useStudyProgress } from './hooks/useStudyProgress'
import { FlashcardStage } from './components/FlashcardStage'
import { QuizStage } from './components/QuizStage'
import { WordbookList } from './components/WordbookList'
import { Part5Stage } from './components/Part5Stage'
import { Part6Stage } from './components/Part6Stage'
import { Part2Stage } from './components/Part2Stage'
import { SimilarWordsStage } from './components/SimilarWordsStage'
import { AssessmentStage } from './components/AssessmentStage'
import { ASSESSMENT_SEED_REVIEWS } from './data/assessmentTests'
import { SyncModal } from './components/SyncModal'
import { MonthlyCalendar } from './components/MonthlyCalendar'
import { CatCompanion } from './components/CatCompanion'
import { DayLogModal } from './components/DayLogModal'
import {
  loadGithubSyncConfig,
  checkRemoteNewerAndPull,
  pushToGithubGist,
} from './utils/githubSync'

export default function App() {
  const [mode, setMode] = useState('flashcards')
  const [deckId, setDeckId] = useState('shuashuaguo')
  const [category, setCategory] = useState('all')
  const [unit, setUnit] = useState('all')
  const [reviewOnly, setReviewOnly] = useState(false)
  const [reviewTab, setReviewTab] = useState('words')
  const [editingGoal, setEditingGoal] = useState(false)
  const [goalDraft, setGoalDraft] = useState('')
  const [phraseGoalDraft, setPhraseGoalDraft] = useState('')
  const [part2GoalDraft, setPart2GoalDraft] = useState('')
  const [part5GoalDraft, setPart5GoalDraft] = useState('')
  const [part6GoalDraft, setPart6GoalDraft] = useState('')
  const [syncOpen, setSyncOpen] = useState(false)
  const [selectedDateKey, setSelectedDateKey] = useState(null)
  const [ghConfig, setGhConfig] = useState(loadGithubSyncConfig)
  const [syncState, setSyncState] = useState('idle') // 'idle' | 'syncing' | 'synced'
  const firstRenderRef = useRef(true)

  const {
    progress,
    todayCount,
    goalReached,
    todayPhraseCount,
    phraseGoalReached,
    todayPart2QuestionsCount,
    part2GoalReached,
    todayPart5QuestionsCount,
    part5GoalReached,
    todayPart6PassagesCount,
    part6GoalReached,
    hasPracticedToday,
    goalsCompletedCount,
    activeGoalsTotal,
    catState,
    daysSinceWater,
    daysLeftBeforeCrisis,
    companionDays,
    recordPractice,
    recordPart5SetCompleted,
    updateBestCombo,
    setDailyGoal,
    setDailyPhraseGoal,
    setDailyPart2Goal,
    setDailyPart5Goal,
    setDailyPart6Goal,
    toggleWordReview,
    togglePhraseReview,
    seedAssessmentReviews,
    waterCat,
    feedCat,
    playWandCat,
    renameCat,
    adoptNewCat,
    resetProgress,
  } = useStudyProgress()

  const allLibraryWords = useMemo(
    () =>
      VOCAB_DECKS.filter((d) => !d.isPhraseDeck).flatMap((d) => d.words),
    []
  )

  useEffect(() => {
    seedAssessmentReviews(ASSESSMENT_SEED_REVIEWS, allLibraryWords)
  }, [seedAssessmentReviews, allLibraryWords])

  const extraCustomWords = useMemo(() => {
    const baseSet = new Set(allLibraryWords.map((w) => w.word.toLowerCase()))
    return (progress.customWords || [])
      .filter((w) => w?.word && !baseSet.has(w.word.toLowerCase()))
      .map((w) => ({
        ...w,
        category: 'custom',
        unit: 0,
        isCustom: true,
      }))
  }, [allLibraryWords, progress.customWords])

  const extraCustomPhrases = useMemo(() => {
    const baseSet = new Set(ALL_PHRASE_ITEMS.map((p) => p.word.toLowerCase()))
    return (progress.reviewPhrases || [])
      .filter((p) => p?.word && !baseSet.has(p.word.toLowerCase()))
      .map((p) => ({
        ...p,
        category: 'custom',
        unit: 0,
        isPhrase: true,
        isCustom: true,
      }))
  }, [progress.reviewPhrases])

  const decks = useMemo(
    () =>
      VOCAB_DECKS.map((deck) => {
        if (deck.id === 'bsl-tsl' && extraCustomWords.length > 0) {
          return { ...deck, words: [...extraCustomWords, ...deck.words] }
        }
        if (deck.id === 'phrases-extra' && extraCustomPhrases.length > 0) {
          return { ...deck, words: [...extraCustomPhrases, ...deck.words] }
        }
        return deck
      }),
    [extraCustomWords, extraCustomPhrases]
  )

  const activeDeck = useMemo(
    () => decks.find((d) => d.id === deckId) || decks[0],
    [decks, deckId]
  )

  const deckUnits = useMemo(
    () => getDeckUnits(activeDeck.words),
    [activeDeck]
  )

  const handleDeckChange = (nextDeckId) => {
    setDeckId(nextDeckId)
    setCategory('all')
    setUnit('all')
  }

  const allItemsMap = useMemo(() => {
    const map = new Map()
    for (const item of [
      ...allLibraryWords,
      ...ALL_PHRASE_ITEMS,
      ...(progress.customWords || []),
      ...(progress.reviewPhrases || []),
    ]) {
      if (!map.has(item.id)) map.set(item.id, item)
    }
    return map
  }, [allLibraryWords, progress.customWords, progress.reviewPhrases])

  const handleToggleDayLogReview = (itemId) => {
    const isCurrentlyReview = progress.wordStatus[itemId] === 'review'
    recordPractice(itemId, isCurrentlyReview ? 'mastered' : 'review')
  }

  const reviewWordsList = useMemo(() => {
    const customList = (progress.customWords || []).filter(
      (w) => progress.wordStatus[w.id] === 'review'
    )
    const libraryList = allLibraryWords.filter(
      (w) => progress.wordStatus[w.id] === 'review'
    )
    return [...customList, ...libraryList]
  }, [allLibraryWords, progress.customWords, progress.wordStatus])

  const reviewPhrasesList = useMemo(() => {
    const fromPart5 = (progress.reviewPhrases || []).filter(
      (p) => progress.wordStatus[p.id] === 'review'
    )
    const fromDeck = ALL_PHRASE_ITEMS.filter(
      (p) => progress.wordStatus[p.id] === 'review'
    )
    return [...fromPart5, ...fromDeck]
  }, [progress.reviewPhrases, progress.wordStatus])

  const totalReviewCount = reviewWordsList.length + reviewPhrasesList.length

  const openGoalEditor = () => {
    setGoalDraft(String(progress.dailyGoal))
    setPhraseGoalDraft(String(progress.dailyPhraseGoal || 5))
    setPart2GoalDraft(String(progress.dailyPart2Goal ?? 10))
    setPart5GoalDraft(String(progress.dailyPart5Goal ?? 15))
    setPart6GoalDraft(String(progress.dailyPart6Goal ?? 2))
    setEditingGoal((prev) => !prev)
  }

  const applyCustomGoal = (e) => {
    e.preventDefault()
    setDailyGoal(goalDraft)
  }

  const applyCustomPhraseGoal = (e) => {
    e.preventDefault()
    setDailyPhraseGoal(phraseGoalDraft)
  }

  const applyCustomPart2Goal = (e) => {
    e.preventDefault()
    setDailyPart2Goal(part2GoalDraft)
  }

  const applyCustomPart5Goal = (e) => {
    e.preventDefault()
    setDailyPart5Goal(part5GoalDraft)
  }

  const applyCustomPart6Goal = (e) => {
    e.preventDefault()
    setDailyPart6Goal(part6GoalDraft)
  }

  // On page load: if GitHub sync is connected, check if remote Gist is newer and pull
  useEffect(() => {
    if (!ghConfig?.token || !ghConfig?.gistId) return undefined
    let cancelled = false
    checkRemoteNewerAndPull(ghConfig).then((res) => {
      if (!cancelled && res.updated) {
        window.location.reload()
      }
    })
    return () => {
      cancelled = true
    }
    // Run once on mount when token exists
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // Auto-push to GitHub Gist (debounced 2.5s) whenever study progress changes
  useEffect(() => {
    if (firstRenderRef.current) {
      firstRenderRef.current = false
      return undefined
    }
    if (!ghConfig?.token) return undefined

    setSyncState('syncing')
    const timer = window.setTimeout(async () => {
      try {
        const updated = await pushToGithubGist(ghConfig)
        setGhConfig(updated)
        setSyncState('synced')
      } catch {
        setSyncState('idle')
      }
    }, 2500)

    return () => window.clearTimeout(timer)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [progress])

  const deckMasteredCount = useMemo(
    () =>
      activeDeck.words.filter((w) => progress.wordStatus[w.id] === 'mastered')
        .length,
    [activeDeck, progress.wordStatus]
  )

  const deckReviewCount = useMemo(
    () =>
      activeDeck.words.filter((w) => progress.wordStatus[w.id] === 'review')
        .length,
    [activeDeck, progress.wordStatus]
  )

  const filteredWords = useMemo(() => {
    if (reviewOnly) {
      return reviewTab === 'phrases' ? reviewPhrasesList : reviewWordsList
    }
    return activeDeck.words.filter((item) => {
      const matchFilter = matchesDeckFilter(activeDeck, item, category)
      const matchUnit = unit === 'all' || (item.unit ?? 1) === Number(unit)
      return matchFilter && matchUnit
    })
  }, [
    reviewOnly,
    reviewTab,
    reviewPhrasesList,
    reviewWordsList,
    activeDeck,
    category,
    unit,
  ])

  const progressRatio = Math.min(1, todayCount / progress.dailyGoal)
  const phraseGoal = progress.dailyPhraseGoal || 5
  const phraseProgressRatio = Math.min(1, todayPhraseCount / phraseGoal)
  const part2Goal = progress.dailyPart2Goal ?? 10
  const part2ProgressRatio =
    part2Goal > 0 ? Math.min(1, todayPart2QuestionsCount / part2Goal) : 0
  const part5Goal = progress.dailyPart5Goal ?? 15
  const part5ProgressRatio =
    part5Goal > 0 ? Math.min(1, todayPart5QuestionsCount / part5Goal) : 0
  const part6Goal = progress.dailyPart6Goal ?? 2
  const part6ProgressRatio =
    part6Goal > 0 ? Math.min(1, todayPart6PassagesCount / part6Goal) : 0
  const allGoalsReached =
    activeGoalsTotal > 0 && goalsCompletedCount >= activeGoalsTotal

  return (
    <div className="app-shell">
      <header className="top-header">
        <div className="brand-group">
          <div className="brand-mark" aria-hidden="true">
            <BookOpen size={20} />
          </div>
          <div>
            <h1 className="brand-title">Daily TOEIC</h1>
            <p className="brand-sub">
              {(TOTAL_UNIQUE_WORDS + extraCustomWords.length).toLocaleString()} 單字 ·{' '}
              {ALL_PHRASE_ITEMS.length + extraCustomPhrases.length} 片語 · Part 2 / 5 / 6
            </p>
          </div>
        </div>

        <nav className="mode-tabs" aria-label="練習模式切換">
          <button
            type="button"
            className={`mode-tab ${mode === 'flashcards' ? 'is-active' : ''}`}
            onClick={() => setMode('flashcards')}
          >
            <Layers size={16} />
            單字/片語卡
          </button>
          <button
            type="button"
            className={`mode-tab ${mode === 'wordbook' ? 'is-active' : ''}`}
            onClick={() => setMode('wordbook')}
          >
            <List size={16} />
            單字/片語表
          </button>
          <button
            type="button"
            className={`mode-tab ${mode === 'quiz' ? 'is-active' : ''}`}
            onClick={() => setMode('quiz')}
          >
            <Zap size={16} />
            四選一測驗
          </button>
          <button
            type="button"
            className={`mode-tab ${mode === 'similar' ? 'is-active' : ''}`}
            onClick={() => setMode('similar')}
          >
            <Shuffle size={16} />
            相似詞配對
          </button>
          <button
            type="button"
            className={`mode-tab ${mode === 'part2' ? 'is-active' : ''}`}
            onClick={() => setMode('part2')}
          >
            <Headphones size={16} />
            Part 2 聽力
          </button>
          <button
            type="button"
            className={`mode-tab ${mode === 'part5' ? 'is-active' : ''}`}
            onClick={() => setMode('part5')}
          >
            <FileText size={16} />
            Part 5 填空
          </button>
          <button
            type="button"
            className={`mode-tab ${mode === 'part6' ? 'is-active' : ''}`}
            onClick={() => setMode('part6')}
          >
            <BookText size={16} />
            Part 6 短文
          </button>
          <button
            type="button"
            className={`mode-tab ${mode === 'assessment' ? 'is-active' : ''}`}
            onClick={() => setMode('assessment')}
          >
            <ClipboardCheck size={16} />
            能力測驗
          </button>
        </nav>
      </header>

      <section className="daily-strip" aria-label="今日學習進度與打卡">
        <div className="daily-goal-block">
          <div className="daily-goal-head">
            <span className="daily-goal-label">
              {allGoalsReached
                ? activeGoalsTotal === 5
                  ? '今日五項目標已全部達成'
                  : `今日 ${activeGoalsTotal} 項目標已全部達成`
                : '今日學習目標'}
            </span>
            <div className="daily-goal-right">
              <button
                type="button"
                className={`goal-edit-btn ${ghConfig ? 'is-synced' : ''}`}
                onClick={() => setSyncOpen(true)}
              >
                <RefreshCw size={13} />
                {!ghConfig
                  ? 'GitHub 同步'
                  : syncState === 'syncing'
                    ? '同步中...'
                    : '雲端已連線'}
              </button>
              <button
                type="button"
                className={`goal-edit-btn ${editingGoal ? 'is-active' : ''}`}
                onClick={openGoalEditor}
                aria-expanded={editingGoal}
              >
                <SlidersHorizontal size={13} />
                調整目標
              </button>
            </div>
          </div>

          <div className="dual-goals-grid">
            <div className="goal-bar-item">
              <div className="goal-bar-row">
                <span className="goal-bar-name">單字</span>
                <span className={`daily-goal-count ${goalReached ? 'is-done' : ''}`}>
                  {todayCount}/{progress.dailyGoal} 字
                </span>
              </div>
              <div
                className="progress-track"
                role="progressbar"
                aria-label="今日單字目標進度"
                aria-valuenow={todayCount}
                aria-valuemin={0}
                aria-valuemax={progress.dailyGoal}
              >
                <div
                  className={`progress-fill ${goalReached ? 'is-done' : ''}`}
                  style={{ transform: `scaleX(${progressRatio})` }}
                />
              </div>
            </div>

            <div className="goal-bar-item">
              <div className="goal-bar-row">
                <span className="goal-bar-name">片語</span>
                <span
                  className={`daily-goal-count ${phraseGoalReached ? 'is-done' : ''}`}
                >
                  {todayPhraseCount}/{phraseGoal} 組
                </span>
              </div>
              <div
                className="progress-track"
                role="progressbar"
                aria-label="今日片語目標進度"
                aria-valuenow={todayPhraseCount}
                aria-valuemin={0}
                aria-valuemax={phraseGoal}
              >
                <div
                  className={`progress-fill ${phraseGoalReached ? 'is-done' : ''}`}
                  style={{ transform: `scaleX(${phraseProgressRatio})` }}
                />
              </div>
            </div>

            <div className="goal-bar-item">
              <div className="goal-bar-row">
                <span className="goal-bar-name">Part 2</span>
                <span
                  className={`daily-goal-count ${
                    part2Goal === 0
                      ? 'is-rest'
                      : part2GoalReached
                        ? 'is-done'
                        : ''
                  }`}
                >
                  {part2Goal === 0
                    ? todayPart2QuestionsCount > 0
                      ? `額外練習 ${todayPart2QuestionsCount} 題`
                      : '今日休息'
                    : `${todayPart2QuestionsCount}/${part2Goal} 題`}
                </span>
              </div>
              <div
                className="progress-track"
                role="progressbar"
                aria-label="今日 Part 2 目標進度"
                aria-valuenow={todayPart2QuestionsCount}
                aria-valuemin={0}
                aria-valuemax={part2Goal}
              >
                <div
                  className={`progress-fill ${part2GoalReached ? 'is-done' : ''}`}
                  style={{ transform: `scaleX(${part2ProgressRatio})` }}
                />
              </div>
            </div>

            <div className="goal-bar-item">
              <div className="goal-bar-row">
                <span className="goal-bar-name">Part 5</span>
                <span
                  className={`daily-goal-count ${
                    part5Goal === 0
                      ? 'is-rest'
                      : part5GoalReached
                        ? 'is-done'
                        : ''
                  }`}
                >
                  {part5Goal === 0
                    ? todayPart5QuestionsCount > 0
                      ? `額外練習 ${todayPart5QuestionsCount} 題`
                      : '今日休息'
                    : `${todayPart5QuestionsCount}/${part5Goal} 題`}
                </span>
              </div>
              <div
                className="progress-track"
                role="progressbar"
                aria-label="今日 Part 5 目標進度"
                aria-valuenow={todayPart5QuestionsCount}
                aria-valuemin={0}
                aria-valuemax={part5Goal}
              >
                <div
                  className={`progress-fill ${part5GoalReached ? 'is-done' : ''}`}
                  style={{ transform: `scaleX(${part5ProgressRatio})` }}
                />
              </div>
            </div>

            <div className="goal-bar-item">
              <div className="goal-bar-row">
                <span className="goal-bar-name">Part 6</span>
                <span
                  className={`daily-goal-count ${
                    part6Goal === 0
                      ? 'is-rest'
                      : part6GoalReached
                        ? 'is-done'
                        : ''
                  }`}
                >
                  {part6Goal === 0
                    ? todayPart6PassagesCount > 0
                      ? `額外練習 ${todayPart6PassagesCount} 篇`
                      : '今日休息'
                    : `${todayPart6PassagesCount}/${part6Goal} 篇`}
                </span>
              </div>
              <div
                className="progress-track"
                role="progressbar"
                aria-label="今日 Part 6 目標進度"
                aria-valuenow={todayPart6PassagesCount}
                aria-valuemin={0}
                aria-valuemax={part6Goal}
              >
                <div
                  className={`progress-fill ${part6GoalReached ? 'is-done' : ''}`}
                  style={{ transform: `scaleX(${part6ProgressRatio})` }}
                />
              </div>
            </div>
          </div>

          {editingGoal && (
            <div className="goal-editor" aria-label="設定每日目標">
              <div className="goal-editor-row">
                <span className="goal-editor-label">每日單字</span>
                <div className="goal-presets">
                  {[5, 10, 20, 30, 50].map((num) => (
                    <button
                      key={num}
                      type="button"
                      className={`goal-preset-btn ${
                        progress.dailyGoal === num ? 'is-active' : ''
                      }`}
                      onClick={() => {
                        setDailyGoal(num)
                        setGoalDraft(String(num))
                      }}
                    >
                      {num} 字
                    </button>
                  ))}
                </div>
                <form className="goal-custom-form" onSubmit={applyCustomGoal}>
                  <input
                    type="number"
                    min={1}
                    max={200}
                    className="goal-input"
                    value={goalDraft}
                    onChange={(e) => setGoalDraft(e.target.value)}
                    aria-label="自訂每日單字目標"
                  />
                  <button type="submit" className="goal-save-btn">
                    套用
                  </button>
                </form>
              </div>

              <div className="goal-editor-row">
                <span className="goal-editor-label">每日片語</span>
                <div className="goal-presets">
                  {[3, 5, 10, 15, 20].map((num) => (
                    <button
                      key={num}
                      type="button"
                      className={`goal-preset-btn ${
                        phraseGoal === num ? 'is-active' : ''
                      }`}
                      onClick={() => {
                        setDailyPhraseGoal(num)
                        setPhraseGoalDraft(String(num))
                      }}
                    >
                      {num} 組
                    </button>
                  ))}
                </div>
                <form
                  className="goal-custom-form"
                  onSubmit={applyCustomPhraseGoal}
                >
                  <input
                    type="number"
                    min={1}
                    max={100}
                    className="goal-input"
                    value={phraseGoalDraft}
                    onChange={(e) => setPhraseGoalDraft(e.target.value)}
                    aria-label="自訂每日片語目標"
                  />
                  <button type="submit" className="goal-save-btn">
                    套用
                  </button>
                </form>
              </div>

              <div className="goal-editor-row">
                <span className="goal-editor-label">每日 Part 2</span>
                <div className="goal-presets">
                  {[0, 5, 10, 15, 25].map((num) => (
                    <button
                      key={num}
                      type="button"
                      className={`goal-preset-btn ${
                        part2Goal === num ? 'is-active' : ''
                      }`}
                      onClick={() => {
                        setDailyPart2Goal(num)
                        setPart2GoalDraft(String(num))
                      }}
                    >
                      {num} 題
                    </button>
                  ))}
                </div>
                <form
                  className="goal-custom-form"
                  onSubmit={applyCustomPart2Goal}
                >
                  <input
                    type="number"
                    min={0}
                    max={100}
                    className="goal-input"
                    value={part2GoalDraft}
                    onChange={(e) => setPart2GoalDraft(e.target.value)}
                    aria-label="自訂每日 Part 2 題數"
                  />
                  <button type="submit" className="goal-save-btn">
                    套用
                  </button>
                </form>
              </div>

              <div className="goal-editor-row">
                <span className="goal-editor-label">每日 Part 5</span>
                <div className="goal-presets">
                  {[0, 15, 30, 45, 60].map((num) => (
                    <button
                      key={num}
                      type="button"
                      className={`goal-preset-btn ${
                        part5Goal === num ? 'is-active' : ''
                      }`}
                      onClick={() => {
                        setDailyPart5Goal(num)
                        setPart5GoalDraft(String(num))
                      }}
                    >
                      {num} 題
                    </button>
                  ))}
                </div>
                <form
                  className="goal-custom-form"
                  onSubmit={applyCustomPart5Goal}
                >
                  <input
                    type="number"
                    min={0}
                    max={120}
                    className="goal-input"
                    value={part5GoalDraft}
                    onChange={(e) => setPart5GoalDraft(e.target.value)}
                    aria-label="自訂每日 Part 5 題數"
                  />
                  <button type="submit" className="goal-save-btn">
                    套用
                  </button>
                </form>
              </div>

              <div className="goal-editor-row">
                <span className="goal-editor-label">每日 Part 6</span>
                <div className="goal-presets">
                  {[0, 2, 4, 6, 8].map((num) => (
                    <button
                      key={num}
                      type="button"
                      className={`goal-preset-btn ${
                        part6Goal === num ? 'is-active' : ''
                      }`}
                      onClick={() => {
                        setDailyPart6Goal(num)
                        setPart6GoalDraft(String(num))
                      }}
                    >
                      {num} 篇
                    </button>
                  ))}
                </div>
                <form
                  className="goal-custom-form"
                  onSubmit={applyCustomPart6Goal}
                >
                  <input
                    type="number"
                    min={0}
                    max={12}
                    className="goal-input"
                    value={part6GoalDraft}
                    onChange={(e) => setPart6GoalDraft(e.target.value)}
                    aria-label="自訂每日 Part 6 篇數"
                  />
                  <button type="submit" className="goal-save-btn">
                    套用
                  </button>
                </form>
              </div>
            </div>
          )}

          <div className="daily-stats-row">
            <span className="stat-chip is-amber">
              <Bookmark size={15} />
              待複習 <strong>{reviewWordsList.length}</strong> 單字 /{' '}
              <strong>{reviewPhrasesList.length}</strong> 片語
            </span>
          </div>
        </div>

        <MonthlyCalendar
          activeDates={progress.activeDates}
          perfectDates={progress.perfectDates}
          streakDays={progress.streakDays}
          bestStreakDays={progress.bestStreakDays || 0}
          onSelectDate={(key) => setSelectedDateKey(key)}
        />
      </section>

      <CatCompanion
        catState={catState}
        hasPracticedToday={hasPracticedToday}
        goalsCompletedCount={goalsCompletedCount}
        activeGoalsTotal={activeGoalsTotal}
        daysSinceWater={daysSinceWater}
        daysLeftBeforeCrisis={daysLeftBeforeCrisis}
        companionDays={companionDays}
        onWater={waterCat}
        onFeed={feedCat}
        onPlayWand={playWandCat}
        onRename={renameCat}
        onAdoptNew={adoptNewCat}
      />

      {mode !== 'part2' &&
        mode !== 'part5' &&
        mode !== 'part6' &&
        mode !== 'similar' &&
        mode !== 'assessment' && (
        <>
          <div className="deck-switcher" role="tablist" aria-label="單字與片語庫選擇">
            {decks.map((deck) => {
              const masteredInDeck = deck.words.filter(
                (w) => progress.wordStatus[w.id] === 'mastered'
              ).length
              const ratio =
                deck.words.length > 0 ? masteredInDeck / deck.words.length : 0
              return (
                <button
                  key={deck.id}
                  type="button"
                  role="tab"
                  aria-selected={deckId === deck.id}
                  className={`deck-btn ${deckId === deck.id ? 'is-active' : ''}`}
                  onClick={() => handleDeckChange(deck.id)}
                >
                  <div className="deck-btn-row">
                    <span>{deck.label}</span>
                    <span className="deck-count">
                      <CheckCircle2 size={12} />
                      {masteredInDeck}/{deck.words.length} {deck.unitNoun || '字'}
                    </span>
                  </div>
                  <div className="deck-mini-track" aria-hidden="true">
                    <div
                      className="deck-mini-fill"
                      style={{ transform: `scaleX(${ratio})` }}
                    />
                  </div>
                </button>
              )
            })}
          </div>

          <div className="filter-bar">
            <div className="category-pills" role="group" aria-label="分類篩選">
              {activeDeck.filters.map((flt) => (
                <button
                  key={flt.id}
                  type="button"
                  className={`pill-btn ${category === flt.id ? 'is-active' : ''}`}
                  onClick={() => setCategory(flt.id)}
                >
                  {flt.label}
                </button>
              ))}
            </div>

            <div className="filter-actions">
              <select
                className="unit-select"
                aria-label="選擇學習單元"
                value={unit}
                onChange={(e) => setUnit(e.target.value)}
              >
                <option value="all">全部單元（{activeDeck.words.length} 字）</option>
                {deckUnits.map((u) => (
                  <option key={u.id} value={String(u.id)}>
                    {u.label}
                  </option>
                ))}
              </select>

              <button
                type="button"
                className={`review-toggle ${reviewOnly ? 'is-active' : ''}`}
                onClick={() => setReviewOnly((v) => !v)}
              >
                <Bookmark size={15} />
                只看待複習 ({totalReviewCount})
              </button>
            </div>
          </div>

          {reviewOnly && (
            <div
              className="review-subtabs"
              role="tablist"
              aria-label="待複習分類"
            >
              <button
                type="button"
                role="tab"
                aria-selected={reviewTab === 'words'}
                className={`review-subtab ${reviewTab === 'words' ? 'is-active' : ''}`}
                onClick={() => setReviewTab('words')}
              >
                <span>待複習單字</span>
                <span className="deck-count">{reviewWordsList.length} 字</span>
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={reviewTab === 'phrases'}
                className={`review-subtab ${reviewTab === 'phrases' ? 'is-active' : ''}`}
                onClick={() => setReviewTab('phrases')}
              >
                <span>待複習片語</span>
                <span className="deck-count">{reviewPhrasesList.length} 組</span>
              </button>
            </div>
          )}
        </>
      )}

      <main>
        {mode === 'flashcards' && (
          <FlashcardStage
            words={filteredWords}
            filterKey={`${deckId}-${category}-${unit}-${reviewOnly}-${reviewTab}`}
            wordStatus={progress.wordStatus}
            onMarkStatus={recordPractice}
          />
        )}

        {mode === 'quiz' && (
          <QuizStage
            words={filteredWords}
            allWords={
              reviewOnly && reviewTab === 'phrases'
                ? [...reviewPhrasesList, ...activeDeck.words]
                : [...(progress.customWords || []), ...activeDeck.words]
            }
            filterKey={`${deckId}-${category}-${unit}-${reviewOnly}-${reviewTab}`}
            wordStatus={progress.wordStatus}
            todayPracticedIds={progress.todayPracticedIds}
            todayPracticedPhraseIds={progress.todayPracticedPhraseIds}
            bestCombo={progress.bestCombo}
            onRecordPractice={recordPractice}
            onComboUpdate={updateBestCombo}
          />
        )}

        {mode === 'wordbook' && (
          <WordbookList
            words={filteredWords}
            wordStatus={progress.wordStatus}
          />
        )}

        {mode === 'part2' && (
          <Part2Stage
            allLibraryWords={allLibraryWords}
            wordStatus={progress.wordStatus}
            onRecordPractice={recordPractice}
            onToggleWordReview={toggleWordReview}
          />
        )}

        {mode === 'part5' && (
          <Part5Stage
            allLibraryWords={allLibraryWords}
            wordStatus={progress.wordStatus}
            reviewPhrases={progress.reviewPhrases}
            onRecordPractice={recordPractice}
            onSetCompleted={recordPart5SetCompleted}
            onToggleWordReview={toggleWordReview}
            onTogglePhraseReview={togglePhraseReview}
          />
        )}

        {mode === 'part6' && (
          <Part6Stage
            allLibraryWords={allLibraryWords}
            wordStatus={progress.wordStatus}
            reviewPhrases={progress.reviewPhrases}
            onRecordPractice={recordPractice}
            onToggleWordReview={toggleWordReview}
            onTogglePhraseReview={togglePhraseReview}
          />
        )}

        {mode === 'similar' && (
          <SimilarWordsStage
            allLibraryWords={allLibraryWords}
            wordStatus={progress.wordStatus}
            onToggleWordReview={toggleWordReview}
          />
        )}

        {mode === 'assessment' && (
          <AssessmentStage
            allLibraryWords={allLibraryWords}
            wordStatus={progress.wordStatus}
            reviewPhrases={progress.reviewPhrases}
            onToggleWordReview={toggleWordReview}
            onTogglePhraseReview={togglePhraseReview}
          />
        )}
      </main>

      <footer className="app-footer">
        <span>
          字庫來源：
          <a
            href={VOCAB_SOURCE_META.url}
            target="_blank"
            rel="noreferrer"
            className="ghost-link"
          >
            {VOCAB_SOURCE_META.name}
          </a>
          （{VOCAB_SOURCE_META.authors} · {VOCAB_SOURCE_META.license}）· 進度自動儲存在本機瀏覽器
        </span>
        <div className="footer-actions">
          <button
            type="button"
            className="ghost-link"
            onClick={() => setSyncOpen(true)}
          >
            跨裝置同步 / 備份
          </button>
          <button
            type="button"
            className="ghost-link"
            onClick={resetProgress}
          >
            重設學習紀錄
          </button>
        </div>
      </footer>

      {syncOpen && (
        <SyncModal
          onClose={() => setSyncOpen(false)}
          onConfigChange={(next) => setGhConfig(next)}
        />
      )}

      {selectedDateKey && (
        <DayLogModal
          dateKey={selectedDateKey}
          log={progress.dailyLogs?.[selectedDateKey] || null}
          hasCheckIn={(progress.activeDates || []).includes(selectedDateKey)}
          catName={catState.name}
          allItemsMap={allItemsMap}
          wordStatus={progress.wordStatus}
          onToggleReviewStatus={handleToggleDayLogReview}
          onClose={() => setSelectedDateKey(null)}
        />
      )}
    </div>
  )
}
