import { useState, useEffect, useCallback } from 'react'

const STORAGE_KEY = 'kototoeic_progress_v1'
const DEFAULT_DAILY_GOAL = 10
const DEFAULT_DAILY_PHRASE_GOAL = 5
const DEFAULT_DAILY_PART5_GOAL = 1

function isPhraseId(id) {
  return (
    typeof id === 'string' &&
    (id.startsWith('prepedu-phr-') ||
      id.startsWith('phrase-') ||
      id.startsWith('phr-'))
  )
}

function isPart5Id(id) {
  return typeof id === 'string' && id.startsWith('p5-')
}

function getLocalDateKey(date = new Date()) {
  const y = date.getFullYear()
  const m = String(date.getMonth() + 1).padStart(2, '0')
  const d = String(date.getDate()).padStart(2, '0')
  return `${y}-${m}-${d}`
}

function getPreviousDateKey(date = new Date()) {
  const prev = new Date(date)
  prev.setDate(prev.getDate() - 1)
  return getLocalDateKey(prev)
}

function loadInitialState() {
  const today = getLocalDateKey()
  const fallback = {
    wordStatus: {},
    customWords: [],
    reviewPhrases: [],
    dailyGoal: DEFAULT_DAILY_GOAL,
    dailyPhraseGoal: DEFAULT_DAILY_PHRASE_GOAL,
    dailyPart5Goal: DEFAULT_DAILY_PART5_GOAL,
    todayDate: today,
    todayPracticedIds: [],
    todayPracticedPhraseIds: [],
    todayPart5QuestionIds: [],
    todayCompletedPart5Sets: [],
    streakDays: 0,
    lastActiveDate: null,
    activeDates: [],
    bestCombo: 0,
  }

  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    if (!raw) return fallback
    const parsed = JSON.parse(raw)
    if (parsed.todayDate !== today) {
      const yesterday = getPreviousDateKey()
      const streakStillValid =
        parsed.lastActiveDate === yesterday || parsed.lastActiveDate === today
      return {
        ...fallback,
        ...parsed,
        todayDate: today,
        todayPracticedIds: [],
        todayPracticedPhraseIds: [],
        todayPart5QuestionIds: [],
        todayCompletedPart5Sets: [],
        part5Backfilled: true,
        streakDays: streakStillValid ? parsed.streakDays || 0 : 0,
      }
    }

    // One-time backfill for Part 5 answers completed today before question-level tracking was added
    if (!parsed.part5Backfilled) {
      let existingPart5Ids = []
      try {
        const p5Raw = window.localStorage.getItem('kototoeic_part5_progress_v1')
        const p5Parsed = p5Raw ? JSON.parse(p5Raw) : null
        if (p5Parsed?.answers && typeof p5Parsed.answers === 'object') {
          existingPart5Ids = Object.keys(p5Parsed.answers)
        }
      } catch {
        // Ignore parse error
      }
      const mergedPart5 = Array.from(
        new Set([...(parsed.todayPart5QuestionIds || []), ...existingPart5Ids])
      )
      const cleanedWords = (parsed.todayPracticedIds || []).filter(
        (id) => !isPart5Id(id)
      )
      return {
        ...fallback,
        ...parsed,
        todayPracticedIds: cleanedWords,
        todayPart5QuestionIds: mergedPart5,
        part5Backfilled: true,
      }
    }

    return { ...fallback, ...parsed }
  } catch {
    return fallback
  }
}

export function useStudyProgress() {
  const [progress, setProgress] = useState(loadInitialState)

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(progress))
    } catch {
      // Ignore storage quota errors
    }
  }, [progress])

  const recordPractice = useCallback((wordId, status) => {
    const today = getLocalDateKey()
    const yesterday = getPreviousDateKey()

    setProgress((prev) => {
      const isNewDay = prev.todayDate !== today
      const currentWords = isNewDay ? [] : prev.todayPracticedIds || []
      const currentPhrases = isNewDay ? [] : prev.todayPracticedPhraseIds || []
      const currentPart5Qs = isNewDay ? [] : prev.todayPart5QuestionIds || []
      const currentSets = isNewDay ? [] : prev.todayCompletedPart5Sets || []

      let nextWords = currentWords
      let nextPhrases = currentPhrases
      let nextPart5Qs = currentPart5Qs
      if (isPhraseId(wordId)) {
        nextPhrases = currentPhrases.includes(wordId)
          ? currentPhrases
          : [...currentPhrases, wordId]
      } else if (isPart5Id(wordId)) {
        nextPart5Qs = currentPart5Qs.includes(wordId)
          ? currentPart5Qs
          : [...currentPart5Qs, wordId]
      } else {
        nextWords = currentWords.includes(wordId)
          ? currentWords
          : [...currentWords, wordId]
      }

      let nextStreak = prev.streakDays
      if (prev.lastActiveDate !== today) {
        nextStreak = prev.lastActiveDate === yesterday ? prev.streakDays + 1 : 1
      }

      const nextActiveDates = prev.activeDates.includes(today)
        ? prev.activeDates
        : [...prev.activeDates.slice(-13), today]

      const nextWordStatus = status
        ? { ...prev.wordStatus, [wordId]: status }
        : prev.wordStatus

      return {
        ...prev,
        wordStatus: nextWordStatus,
        todayDate: today,
        todayPracticedIds: nextWords,
        todayPracticedPhraseIds: nextPhrases,
        todayPart5QuestionIds: nextPart5Qs,
        todayCompletedPart5Sets: currentSets,
        streakDays: nextStreak,
        lastActiveDate: today,
        activeDates: nextActiveDates,
      }
    })
  }, [])

  const updateBestCombo = useCallback((combo) => {
    setProgress((prev) => {
      if (combo <= prev.bestCombo) return prev
      return { ...prev, bestCombo: combo }
    })
  }, [])

  const setDailyGoal = useCallback((nextGoal) => {
    const parsed = Math.round(Number(nextGoal))
    if (!Number.isFinite(parsed)) return
    const clamped = Math.min(200, Math.max(1, parsed))
    setProgress((prev) => ({
      ...prev,
      dailyGoal: clamped,
    }))
  }, [])

  const setDailyPhraseGoal = useCallback((nextGoal) => {
    const parsed = Math.round(Number(nextGoal))
    if (!Number.isFinite(parsed)) return
    const clamped = Math.min(100, Math.max(1, parsed))
    setProgress((prev) => ({
      ...prev,
      dailyPhraseGoal: clamped,
    }))
  }, [])

  const setDailyPart5Goal = useCallback((nextGoal) => {
    const parsed = Number(nextGoal)
    if (!Number.isFinite(parsed)) return
    const snapped = Math.round(parsed * 2) / 2
    const clamped = Math.min(10, Math.max(0.5, snapped))
    setProgress((prev) => ({
      ...prev,
      dailyPart5Goal: clamped,
    }))
  }, [])

  const recordPart5SetCompleted = useCallback((setId) => {
    const today = getLocalDateKey()
    const yesterday = getPreviousDateKey()

    setProgress((prev) => {
      const isNewDay = prev.todayDate !== today
      const currentSets = isNewDay ? [] : prev.todayCompletedPart5Sets || []
      const nextSets = currentSets.includes(setId)
        ? currentSets
        : [...currentSets, setId]

      let nextStreak = prev.streakDays
      if (prev.lastActiveDate !== today) {
        nextStreak = prev.lastActiveDate === yesterday ? prev.streakDays + 1 : 1
      }

      const nextActiveDates = prev.activeDates.includes(today)
        ? prev.activeDates
        : [...prev.activeDates.slice(-13), today]

      return {
        ...prev,
        todayDate: today,
        todayPracticedIds: isNewDay ? [] : prev.todayPracticedIds,
        todayCompletedPart5Sets: nextSets,
        streakDays: nextStreak,
        lastActiveDate: today,
        activeDates: nextActiveDates,
      }
    })
  }, [])

  const toggleWordReview = useCallback((wordEntry, existingId = null) => {
    setProgress((prev) => {
      const targetId =
        existingId ||
        `custom-${wordEntry.word.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`
      const currentlyReview = prev.wordStatus[targetId] === 'review'

      const nextStatus = { ...prev.wordStatus }
      if (currentlyReview) {
        delete nextStatus[targetId]
      } else {
        nextStatus[targetId] = 'review'
      }

      let nextCustomWords = prev.customWords || []
      if (!existingId && !currentlyReview) {
        const exists = nextCustomWords.some((w) => w.id === targetId)
        if (!exists) {
          nextCustomWords = [
            {
              id: targetId,
              word: wordEntry.word,
              partOfSpeech: wordEntry.partOfSpeech || 'v.',
              meaning: wordEntry.meaning,
              example: wordEntry.example || '',
              exampleZh: wordEntry.exampleZh || '',
              tip: wordEntry.tip || '由 Part 5 單句填空新增的自訂單字卡',
              isCustom: true,
            },
            ...nextCustomWords,
          ]
        }
      }

      return {
        ...prev,
        wordStatus: nextStatus,
        customWords: nextCustomWords,
      }
    })
  }, [])

  const togglePhraseReview = useCallback((phraseEntry) => {
    setProgress((prev) => {
      const list = prev.reviewPhrases || []
      const exists = list.some((p) => p.id === phraseEntry.id)
      const nextList = exists
        ? list.filter((p) => p.id !== phraseEntry.id)
        : [
            {
              id: phraseEntry.id,
              word: phraseEntry.phrase,
              partOfSpeech: 'phr.',
              meaning: phraseEntry.meaning,
              example: phraseEntry.example || '',
              exampleZh: phraseEntry.exampleZh || '',
              tip: 'Part 5 高頻多益片語',
              isPhrase: true,
            },
            ...list,
          ]

      const nextStatus = { ...prev.wordStatus }
      if (exists) {
        delete nextStatus[phraseEntry.id]
      } else {
        nextStatus[phraseEntry.id] = 'review'
      }

      return {
        ...prev,
        reviewPhrases: nextList,
        wordStatus: nextStatus,
      }
    })
  }, [])

  const resetProgress = useCallback(() => {
    const today = getLocalDateKey()
    setProgress((prev) => ({
      wordStatus: {},
      customWords: [],
      reviewPhrases: [],
      dailyGoal: prev.dailyGoal || DEFAULT_DAILY_GOAL,
      dailyPhraseGoal: prev.dailyPhraseGoal || DEFAULT_DAILY_PHRASE_GOAL,
      dailyPart5Goal: prev.dailyPart5Goal || DEFAULT_DAILY_PART5_GOAL,
      todayDate: today,
      todayPracticedIds: [],
      todayPracticedPhraseIds: [],
      todayPart5QuestionIds: [],
      todayCompletedPart5Sets: [],
      streakDays: 0,
      lastActiveDate: null,
      activeDates: [],
      bestCombo: 0,
    }))
  }, [])

  const todayCount = (progress.todayPracticedIds || []).length
  const goalReached = todayCount >= progress.dailyGoal
  const todayPhraseCount = (progress.todayPracticedPhraseIds || []).length
  const phraseGoalReached =
    todayPhraseCount >= (progress.dailyPhraseGoal || DEFAULT_DAILY_PHRASE_GOAL)
  const todayPart5QuestionsCount = Math.max(
    (progress.todayPart5QuestionIds || []).length,
    (progress.todayCompletedPart5Sets || []).length * 30
  )
  const dailyPart5GoalValue = progress.dailyPart5Goal || DEFAULT_DAILY_PART5_GOAL
  const todayPart5SetsCount =
    Math.floor((todayPart5QuestionsCount / 30) * 10) / 10
  const part5GoalReached =
    todayPart5QuestionsCount >= Math.round(dailyPart5GoalValue * 30)
  const masteredCount = Object.values(progress.wordStatus).filter(
    (s) => s === 'mastered'
  ).length
  const reviewCount = Object.values(progress.wordStatus).filter(
    (s) => s === 'review'
  ).length

  // Build last 7 days strip for Japanese check-in stamps
  const recentSevenDays = Array.from({ length: 7 }, (_, idx) => {
    const d = new Date()
    d.setDate(d.getDate() - (6 - idx))
    const key = getLocalDateKey(d)
    const weekdayLabels = ['日', '一', '二', '三', '四', '五', '六']
    return {
      key,
      label: weekdayLabels[d.getDay()],
      dateLabel: `${d.getMonth() + 1}/${d.getDate()}`,
      isToday: idx === 6,
      done: progress.activeDates.includes(key),
    }
  })

  return {
    progress,
    todayCount,
    goalReached,
    todayPhraseCount,
    phraseGoalReached,
    todayPart5QuestionsCount,
    todayPart5SetsCount,
    part5GoalReached,
    masteredCount,
    reviewCount,
    recentSevenDays,
    recordPractice,
    recordPart5SetCompleted,
    updateBestCombo,
    setDailyGoal,
    setDailyPhraseGoal,
    setDailyPart5Goal,
    toggleWordReview,
    togglePhraseReview,
    resetProgress,
  }
}
