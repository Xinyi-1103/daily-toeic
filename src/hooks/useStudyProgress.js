import { useState, useEffect, useCallback } from 'react'

const STORAGE_KEY = 'kototoeic_progress_v1'
const DEFAULT_DAILY_GOAL = 10
const DEFAULT_DAILY_PHRASE_GOAL = 5
const DEFAULT_DAILY_PART2_GOAL = 10 // questions
const DEFAULT_DAILY_PART5_GOAL = 15 // questions
const DEFAULT_DAILY_PART6_GOAL = 2 // passages

function isPhraseId(id) {
  return (
    typeof id === 'string' &&
    (id.startsWith('prepedu-phr-') ||
      id.startsWith('phrase-') ||
      id.startsWith('phr-'))
  )
}

function isPart2Id(id) {
  return typeof id === 'string' && id.startsWith('p2-')
}

function isPart5Id(id) {
  return typeof id === 'string' && id.startsWith('p5-')
}

function isPart6Id(id) {
  return typeof id === 'string' && id.startsWith('p6-')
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

function diffDaysBetweenKeys(laterKey, earlierKey) {
  if (!laterKey || !earlierKey) return 0
  const [y1, m1, d1] = laterKey.split('-').map(Number)
  const [y2, m2, d2] = earlierKey.split('-').map(Number)
  const t1 = Date.UTC(y1, m1 - 1, d1)
  const t2 = Date.UTC(y2, m2 - 1, d2)
  return Math.max(0, Math.round((t1 - t2) / 86400000))
}

function createDefaultCat(today) {
  return {
    name: '麻糬',
    adoptedDate: today,
    lastWateredDate: today,
    todayWatered: false,
    todayFedTier: 0,
    todayPlayedWand: false,
    alive: true,
    diedOnDate: null,
    generation: 1,
  }
}

function buildDayLogSnapshot(prev, today, overrides = {}) {
  const existing = (prev.dailyLogs && prev.dailyLogs[today]) || {}
  return {
    wordIds:
      overrides.wordIds ??
      prev.todayPracticedIds ??
      existing.wordIds ??
      [],
    phraseIds:
      overrides.phraseIds ??
      prev.todayPracticedPhraseIds ??
      existing.phraseIds ??
      [],
    part2Ids:
      overrides.part2Ids ??
      prev.todayPart2QuestionIds ??
      existing.part2Ids ??
      [],
    part5Ids:
      overrides.part5Ids ??
      prev.todayPart5QuestionIds ??
      existing.part5Ids ??
      [],
    part6Ids:
      overrides.part6Ids ??
      prev.todayPart6PassageIds ??
      existing.part6Ids ??
      [],
    wordGoal:
      overrides.wordGoal ??
      prev.dailyGoal ??
      existing.wordGoal ??
      DEFAULT_DAILY_GOAL,
    phraseGoal:
      overrides.phraseGoal ??
      prev.dailyPhraseGoal ??
      existing.phraseGoal ??
      DEFAULT_DAILY_PHRASE_GOAL,
    part2Goal:
      overrides.part2Goal ??
      prev.dailyPart2Goal ??
      existing.part2Goal ??
      DEFAULT_DAILY_PART2_GOAL,
    part5Goal:
      overrides.part5Goal ??
      prev.dailyPart5Goal ??
      existing.part5Goal ??
      DEFAULT_DAILY_PART5_GOAL,
    part6Goal:
      overrides.part6Goal ??
      prev.dailyPart6Goal ??
      existing.part6Goal ??
      DEFAULT_DAILY_PART6_GOAL,
    catWatered:
      overrides.catWatered ??
      prev.cat?.todayWatered ??
      existing.catWatered ??
      false,
    catFedTier:
      overrides.catFedTier ??
      prev.cat?.todayFedTier ??
      existing.catFedTier ??
      0,
    catPlayedWand:
      overrides.catPlayedWand ??
      prev.cat?.todayPlayedWand ??
      existing.catPlayedWand ??
      false,
  }
}

function loadInitialState() {
  const today = getLocalDateKey()
  const fallback = {
    wordStatus: {},
    customWords: [],
    reviewPhrases: [],
    dailyGoal: DEFAULT_DAILY_GOAL,
    dailyPhraseGoal: DEFAULT_DAILY_PHRASE_GOAL,
    dailyPart2Goal: DEFAULT_DAILY_PART2_GOAL,
    dailyPart5Goal: DEFAULT_DAILY_PART5_GOAL,
    dailyPart6Goal: DEFAULT_DAILY_PART6_GOAL,
    goalUnitVersion: 2,
    todayDate: today,
    todayPracticedIds: [],
    todayPracticedPhraseIds: [],
    todayPart2QuestionIds: [],
    todayPart5QuestionIds: [],
    todayPart6PassageIds: [],
    todayCompletedPart5Sets: [],
    streakDays: 0,
    bestStreakDays: 0,
    lastActiveDate: null,
    activeDates: [],
    perfectDates: [],
    dailyLogs: {},
    bestCombo: 0,
    cat: createDefaultCat(today),
  }

  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    if (!raw) return fallback
    const parsed = JSON.parse(raw)

    // Migrate old set-based Part 5 / Part 6 goals (v1) to question/passage units (v2)
    if ((parsed.goalUnitVersion || 1) < 2) {
      if (typeof parsed.dailyPart5Goal === 'number' && parsed.dailyPart5Goal <= 10) {
        parsed.dailyPart5Goal = Math.min(120, Math.max(1, Math.round(parsed.dailyPart5Goal * 30)))
      }
      if (typeof parsed.dailyPart6Goal === 'number' && parsed.dailyPart6Goal <= 5) {
        parsed.dailyPart6Goal = Math.min(12, Math.max(1, Math.round(parsed.dailyPart6Goal * 4)))
      }
      if (parsed.dailyLogs && typeof parsed.dailyLogs === 'object') {
        for (const k of Object.keys(parsed.dailyLogs)) {
          const entry = parsed.dailyLogs[k]
          if (entry && typeof entry.part5Goal === 'number' && entry.part5Goal <= 10) {
            entry.part5Goal = Math.round(entry.part5Goal * 30)
          }
          if (entry && typeof entry.part6Goal === 'number' && entry.part6Goal <= 5) {
            entry.part6Goal = Math.round(entry.part6Goal * 4)
          }
        }
      }
      parsed.goalUnitVersion = 2
    }

    const rawCat = { ...createDefaultCat(today), ...(parsed.cat || {}) }
    const isNewDay = parsed.todayDate !== today

    // Check 7-day dehydration rule (preserve historical calendar & dailyLogs, only reset current streak & cat)
    const daysWithoutWater = diffDaysBetweenKeys(
      today,
      rawCat.lastWateredDate || today
    )
    const diedFromThirst = rawCat.alive && daysWithoutWater >= 7

    const nextCat = diedFromThirst
      ? {
          ...rawCat,
          alive: false,
          diedOnDate: today,
          todayWatered: false,
          todayFedTier: 0,
          todayPlayedWand: false,
        }
      : isNewDay
        ? {
            ...rawCat,
            todayWatered: false,
            todayFedTier: 0,
            todayPlayedWand: false,
          }
        : rawCat

    const baseActiveDates = parsed.activeDates || []
    const basePerfectDates = parsed.perfectDates || []
    const baseDailyLogs = { ...(parsed.dailyLogs || {}) }
    const baseBestStreak = Math.max(
      parsed.bestStreakDays || 0,
      parsed.streakDays || 0
    )

    if (isNewDay) {
      const yesterday = getPreviousDateKey()
      const streakStillValid =
        !diedFromThirst &&
        (parsed.lastActiveDate === yesterday || parsed.lastActiveDate === today)
      return {
        ...fallback,
        ...parsed,
        todayDate: today,
        todayPracticedIds: [],
        todayPracticedPhraseIds: [],
        todayPart2QuestionIds: [],
        todayPart5QuestionIds: [],
        todayPart6PassageIds: [],
        todayCompletedPart5Sets: [],
        activeDates: baseActiveDates,
        perfectDates: basePerfectDates,
        dailyLogs: baseDailyLogs,
        part5Backfilled: true,
        streakDays: streakStillValid ? parsed.streakDays || 0 : 0,
        bestStreakDays: baseBestStreak,
        cat: nextCat,
      }
    }

    let cleanedWords = parsed.todayPracticedIds || []
    let mergedPart5 = parsed.todayPart5QuestionIds || []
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
      mergedPart5 = Array.from(new Set([...mergedPart5, ...existingPart5Ids]))
      cleanedWords = cleanedWords.filter((id) => !isPart5Id(id))
    }

    // Ensure today's dailyLog reflects all existing progress from today
    const hasTodayActivity =
      cleanedWords.length > 0 ||
      (parsed.todayPracticedPhraseIds || []).length > 0 ||
      mergedPart5.length > 0 ||
      nextCat.todayWatered ||
      (nextCat.todayFedTier || 0) > 0

    if (hasTodayActivity) {
      baseDailyLogs[today] = buildDayLogSnapshot(
        {
          ...fallback,
          ...parsed,
          todayPracticedIds: cleanedWords,
          todayPart5QuestionIds: mergedPart5,
          cat: nextCat,
        },
        today
      )
    }

    return {
      ...fallback,
      ...parsed,
      todayPracticedIds: cleanedWords,
      todayPart5QuestionIds: mergedPart5,
      activeDates: baseActiveDates,
      perfectDates: basePerfectDates,
      dailyLogs: baseDailyLogs,
      part5Backfilled: true,
      streakDays: diedFromThirst ? 0 : parsed.streakDays || 0,
      bestStreakDays: baseBestStreak,
      cat: nextCat,
    }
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

  const recordPractice = useCallback((wordId, status, options = {}) => {
    const { countTowardGoal = true } = options
    const today = getLocalDateKey()
    const yesterday = getPreviousDateKey()

    setProgress((prev) => {
      const isNewDay = prev.todayDate !== today
      const currentWords = isNewDay ? [] : prev.todayPracticedIds || []
      const currentPhrases = isNewDay ? [] : prev.todayPracticedPhraseIds || []
      const currentPart2Qs = isNewDay ? [] : prev.todayPart2QuestionIds || []
      const currentPart5Qs = isNewDay ? [] : prev.todayPart5QuestionIds || []
      const currentPart6Ps = isNewDay ? [] : prev.todayPart6PassageIds || []
      const currentSets = isNewDay ? [] : prev.todayCompletedPart5Sets || []

      const nextWordStatus = status
        ? { ...prev.wordStatus, [wordId]: status }
        : prev.wordStatus

      if (!countTowardGoal) {
        return {
          ...prev,
          wordStatus: nextWordStatus,
        }
      }

      let nextWords = currentWords
      let nextPhrases = currentPhrases
      let nextPart2Qs = currentPart2Qs
      let nextPart5Qs = currentPart5Qs
      let nextPart6Ps = currentPart6Ps
      if (isPhraseId(wordId)) {
        nextPhrases = currentPhrases.includes(wordId)
          ? currentPhrases
          : [...currentPhrases, wordId]
      } else if (isPart2Id(wordId)) {
        nextPart2Qs = currentPart2Qs.includes(wordId)
          ? currentPart2Qs
          : [...currentPart2Qs, wordId]
      } else if (isPart5Id(wordId)) {
        nextPart5Qs = currentPart5Qs.includes(wordId)
          ? currentPart5Qs
          : [...currentPart5Qs, wordId]
      } else if (isPart6Id(wordId)) {
        nextPart6Ps = currentPart6Ps.includes(wordId)
          ? currentPart6Ps
          : [...currentPart6Ps, wordId]
      } else {
        nextWords = currentWords.includes(wordId)
          ? currentWords
          : [...currentWords, wordId]
      }

      let nextStreak = prev.streakDays
      if (prev.lastActiveDate !== today) {
        nextStreak = prev.lastActiveDate === yesterday ? prev.streakDays + 1 : 1
      }

      const nextActiveDates = (prev.activeDates || []).includes(today)
        ? prev.activeDates || []
        : [...(prev.activeDates || []), today]

      const nextBestStreak = Math.max(prev.bestStreakDays || 0, nextStreak)
      const nextDailyLogs = {
        ...(prev.dailyLogs || {}),
        [today]: buildDayLogSnapshot(prev, today, {
          wordIds: nextWords,
          phraseIds: nextPhrases,
          part2Ids: nextPart2Qs,
          part5Ids: nextPart5Qs,
          part6Ids: nextPart6Ps,
        }),
      }

      return {
        ...prev,
        wordStatus: nextWordStatus,
        todayDate: today,
        todayPracticedIds: nextWords,
        todayPracticedPhraseIds: nextPhrases,
        todayPart2QuestionIds: nextPart2Qs,
        todayPart5QuestionIds: nextPart5Qs,
        todayPart6PassageIds: nextPart6Ps,
        todayCompletedPart5Sets: currentSets,
        streakDays: nextStreak,
        bestStreakDays: nextBestStreak,
        lastActiveDate: today,
        activeDates: nextActiveDates,
        dailyLogs: nextDailyLogs,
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

  const setDailyPart2Goal = useCallback((nextGoal) => {
    const parsed = Math.round(Number(nextGoal))
    if (!Number.isFinite(parsed)) return
    const clamped = Math.min(100, Math.max(0, parsed))
    const today = getLocalDateKey()
    setProgress((prev) => ({
      ...prev,
      dailyPart2Goal: clamped,
      goalUnitVersion: 2,
      dailyLogs: {
        ...(prev.dailyLogs || {}),
        [today]: buildDayLogSnapshot(prev, today, { part2Goal: clamped }),
      },
    }))
  }, [])

  const setDailyPart5Goal = useCallback((nextGoal) => {
    const parsed = Math.round(Number(nextGoal))
    if (!Number.isFinite(parsed)) return
    const clamped = Math.min(120, Math.max(0, parsed))
    const today = getLocalDateKey()
    setProgress((prev) => ({
      ...prev,
      dailyPart5Goal: clamped,
      goalUnitVersion: 2,
      dailyLogs: {
        ...(prev.dailyLogs || {}),
        [today]: buildDayLogSnapshot(prev, today, { part5Goal: clamped }),
      },
    }))
  }, [])

  const setDailyPart6Goal = useCallback((nextGoal) => {
    const parsed = Math.round(Number(nextGoal))
    if (!Number.isFinite(parsed)) return
    const clamped = Math.min(12, Math.max(0, parsed))
    const today = getLocalDateKey()
    setProgress((prev) => ({
      ...prev,
      dailyPart6Goal: clamped,
      goalUnitVersion: 2,
      dailyLogs: {
        ...(prev.dailyLogs || {}),
        [today]: buildDayLogSnapshot(prev, today, { part6Goal: clamped }),
      },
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

      const nextActiveDates = (prev.activeDates || []).includes(today)
        ? prev.activeDates || []
        : [...(prev.activeDates || []), today]

      return {
        ...prev,
        todayDate: today,
        todayPracticedIds: isNewDay ? [] : prev.todayPracticedIds,
        todayCompletedPart5Sets: nextSets,
        streakDays: nextStreak,
        bestStreakDays: Math.max(prev.bestStreakDays || 0, nextStreak),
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
              tip: wordEntry.tip || '由錯題練習新增的自訂單字卡',
              category: 'custom',
              unit: 0,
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
      const currentlyReview = prev.wordStatus[phraseEntry.id] === 'review'
      const exists = list.some((p) => p.id === phraseEntry.id)
      const nextList = exists
        ? list
        : [
            {
              id: phraseEntry.id,
              word: phraseEntry.phrase,
              partOfSpeech: 'phr.',
              meaning: phraseEntry.meaning,
              example: phraseEntry.example || '',
              exampleZh: phraseEntry.exampleZh || '',
              tip: phraseEntry.tip || '由錯題練習新增的多益高頻片語',
              category: 'custom',
              unit: 0,
              isPhrase: true,
              isCustom: true,
            },
            ...list,
          ]

      const nextStatus = { ...prev.wordStatus }
      if (currentlyReview) {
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

  const seedAssessmentReviews = useCallback((seedConfig, allLibraryWords) => {
    if (!seedConfig?.seedId) return
    setProgress((prev) => {
      const seeded = prev.seededAssessments || []
      if (seeded.includes(seedConfig.seedId)) return prev

      const libraryMap = new Map()
      for (const w of allLibraryWords || []) {
        const key = w.word?.toLowerCase()
        if (key && !libraryMap.has(key)) libraryMap.set(key, w)
      }

      const nextStatus = { ...prev.wordStatus }
      let nextCustomWords = [...(prev.customWords || [])]
      let nextReviewPhrases = [...(prev.reviewPhrases || [])]

      for (const entry of seedConfig.words || []) {
        const existing = libraryMap.get(entry.word.toLowerCase())
        const targetId =
          existing?.id ||
          `custom-${entry.word.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`
        nextStatus[targetId] = 'review'

        if (!existing && !nextCustomWords.some((w) => w.id === targetId)) {
          nextCustomWords = [
            {
              id: targetId,
              word: entry.word,
              partOfSpeech: entry.partOfSpeech || 'n.',
              meaning: entry.meaning,
              example: entry.example || '',
              exampleZh: entry.exampleZh || '',
              tip: entry.tip || '由能力測驗錯題自動加入的自訂單字卡',
              category: 'custom',
              unit: 0,
              isCustom: true,
            },
            ...nextCustomWords,
          ]
        }
      }

      for (const phrase of seedConfig.phrases || []) {
        nextStatus[phrase.id] = 'review'
        if (!nextReviewPhrases.some((p) => p.id === phrase.id)) {
          nextReviewPhrases = [
            {
              id: phrase.id,
              word: phrase.phrase,
              partOfSpeech: 'phr.',
              meaning: phrase.meaning,
              example: phrase.example || '',
              exampleZh: phrase.exampleZh || '',
              tip: phrase.tip || '由能力測驗錯題自動加入的高頻片語',
              category: 'custom',
              unit: 0,
              isPhrase: true,
              isCustom: true,
            },
            ...nextReviewPhrases,
          ]
        }
      }

      return {
        ...prev,
        wordStatus: nextStatus,
        customWords: nextCustomWords,
        reviewPhrases: nextReviewPhrases,
        seededAssessments: [...seeded, seedConfig.seedId],
      }
    })
  }, [])

  const waterCat = useCallback(() => {
    const today = getLocalDateKey()
    setProgress((prev) => {
      const cat = prev.cat || createDefaultCat(today)
      if (!cat.alive) return prev
      const nextCat = {
        ...cat,
        todayWatered: true,
        lastWateredDate: today,
      }
      return {
        ...prev,
        cat: nextCat,
        dailyLogs: {
          ...(prev.dailyLogs || {}),
          [today]: buildDayLogSnapshot(prev, today, { catWatered: true }),
        },
      }
    })
  }, [])

  const feedCat = useCallback((tier) => {
    const today = getLocalDateKey()
    setProgress((prev) => {
      const cat = prev.cat || createDefaultCat(today)
      if (!cat.alive) return prev
      const nextFedTier = Math.max(cat.todayFedTier || 0, tier)
      const nextPerfectDates =
        tier >= 3 && !(prev.perfectDates || []).includes(today)
          ? [...(prev.perfectDates || []), today]
          : prev.perfectDates || []
      return {
        ...prev,
        perfectDates: nextPerfectDates,
        cat: {
          ...cat,
          todayFedTier: nextFedTier,
        },
        dailyLogs: {
          ...(prev.dailyLogs || {}),
          [today]: buildDayLogSnapshot(prev, today, {
            catFedTier: nextFedTier,
          }),
        },
      }
    })
  }, [])

  const playWandCat = useCallback(() => {
    const today = getLocalDateKey()
    setProgress((prev) => {
      const cat = prev.cat || createDefaultCat(today)
      if (!cat.alive) return prev
      const nextPerfectDates = !(prev.perfectDates || []).includes(today)
        ? [...(prev.perfectDates || []), today]
        : prev.perfectDates || []
      return {
        ...prev,
        perfectDates: nextPerfectDates,
        cat: {
          ...cat,
          todayPlayedWand: true,
        },
        dailyLogs: {
          ...(prev.dailyLogs || {}),
          [today]: buildDayLogSnapshot(prev, today, { catPlayedWand: true }),
        },
      }
    })
  }, [])

  const renameCat = useCallback((nextName) => {
    const cleaned = (nextName || '').trim().slice(0, 12)
    if (!cleaned) return
    const today = getLocalDateKey()
    setProgress((prev) => ({
      ...prev,
      cat: {
        ...(prev.cat || createDefaultCat(today)),
        name: cleaned,
      },
    }))
  }, [])

  const adoptNewCat = useCallback((newName) => {
    const today = getLocalDateKey()
    const cleaned = (newName || '').trim().slice(0, 12) || '麻糬'
    setProgress((prev) => ({
      ...prev,
      streakDays: 0,
      lastActiveDate: null,
      bestStreakDays: Math.max(prev.bestStreakDays || 0, prev.streakDays || 0),
      cat: {
        name: cleaned,
        adoptedDate: today,
        lastWateredDate: today,
        todayWatered: false,
        todayFedTier: 0,
        alive: true,
        diedOnDate: null,
        generation: (prev.cat?.generation || 1) + 1,
      },
    }))
  }, [])

  const resetProgress = useCallback(() => {
    const today = getLocalDateKey()
    setProgress((prev) => ({
      wordStatus: {},
      customWords: [],
      reviewPhrases: [],
      dailyGoal: prev.dailyGoal || DEFAULT_DAILY_GOAL,
      dailyPhraseGoal: prev.dailyPhraseGoal || DEFAULT_DAILY_PHRASE_GOAL,
      dailyPart2Goal: prev.dailyPart2Goal ?? DEFAULT_DAILY_PART2_GOAL,
      dailyPart5Goal: prev.dailyPart5Goal ?? DEFAULT_DAILY_PART5_GOAL,
      dailyPart6Goal: prev.dailyPart6Goal ?? DEFAULT_DAILY_PART6_GOAL,
      todayDate: today,
      todayPracticedIds: [],
      todayPracticedPhraseIds: [],
      todayPart2QuestionIds: [],
      todayPart5QuestionIds: [],
      todayPart6PassageIds: [],
      todayCompletedPart5Sets: [],
      streakDays: 0,
      bestStreakDays: 0,
      lastActiveDate: null,
      activeDates: [],
      perfectDates: [],
      dailyLogs: {},
      bestCombo: 0,
      cat: createDefaultCat(today),
    }))
  }, [])

  const todayCount = (progress.todayPracticedIds || []).length
  const goalReached = todayCount >= progress.dailyGoal
  const todayPhraseCount = (progress.todayPracticedPhraseIds || []).length
  const phraseGoalReached =
    todayPhraseCount >= (progress.dailyPhraseGoal || DEFAULT_DAILY_PHRASE_GOAL)

  const todayPart2QuestionsCount = (progress.todayPart2QuestionIds || []).length
  const dailyPart2GoalValue =
    progress.dailyPart2Goal ?? DEFAULT_DAILY_PART2_GOAL
  const part2GoalReached =
    dailyPart2GoalValue > 0 && todayPart2QuestionsCount >= dailyPart2GoalValue

  const todayPart5QuestionsCount = Math.max(
    (progress.todayPart5QuestionIds || []).length,
    (progress.todayCompletedPart5Sets || []).length * 30
  )
  const dailyPart5GoalValue =
    progress.dailyPart5Goal ?? DEFAULT_DAILY_PART5_GOAL
  const part5GoalReached =
    dailyPart5GoalValue > 0 && todayPart5QuestionsCount >= dailyPart5GoalValue

  const todayPart6PassagesCount = (progress.todayPart6PassageIds || []).length
  const dailyPart6GoalValue =
    progress.dailyPart6Goal ?? DEFAULT_DAILY_PART6_GOAL
  const part6GoalReached =
    dailyPart6GoalValue > 0 && todayPart6PassagesCount >= dailyPart6GoalValue

  const activeGoalsTotal =
    2 +
    (dailyPart2GoalValue > 0 ? 1 : 0) +
    (dailyPart5GoalValue > 0 ? 1 : 0) +
    (dailyPart6GoalValue > 0 ? 1 : 0)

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

  const todayKey = getLocalDateKey()
  const catState = progress.cat || createDefaultCat(todayKey)
  const hasPracticedToday =
    todayCount > 0 ||
    todayPhraseCount > 0 ||
    todayPart2QuestionsCount > 0 ||
    todayPart5QuestionsCount > 0 ||
    todayPart6PassagesCount > 0
  const goalsCompletedCount =
    (goalReached ? 1 : 0) +
    (phraseGoalReached ? 1 : 0) +
    (part2GoalReached ? 1 : 0) +
    (part5GoalReached ? 1 : 0) +
    (part6GoalReached ? 1 : 0)
  const daysSinceWater = catState.todayWatered
    ? 0
    : diffDaysBetweenKeys(todayKey, catState.lastWateredDate || todayKey)
  const daysLeftBeforeCrisis = Math.max(0, 7 - daysSinceWater)
  const companionDays =
    diffDaysBetweenKeys(todayKey, catState.adoptedDate || todayKey) + 1

  return {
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
    masteredCount,
    reviewCount,
    recentSevenDays,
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
  }
}
