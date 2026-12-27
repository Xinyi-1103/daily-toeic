import { useState, useMemo, useEffect } from 'react'
import { ChevronLeft, ChevronRight, Flame } from 'lucide-react'

const WEEKDAYS = ['日', '一', '二', '三', '四', '五', '六']
const VIEW_PREF_KEY = 'daily_toeic_cal_view_v1'

function toDateKey(date) {
  const y = date.getFullYear()
  const m = String(date.getMonth() + 1).padStart(2, '0')
  const d = String(date.getDate()).padStart(2, '0')
  return `${y}-${m}-${d}`
}

function getWeekStart(date) {
  const d = new Date(date.getFullYear(), date.getMonth(), date.getDate())
  d.setDate(d.getDate() - d.getDay())
  return d
}

function loadViewPref() {
  try {
    const saved = window.localStorage.getItem(VIEW_PREF_KEY)
    return saved === 'month' ? 'month' : 'week'
  } catch {
    return 'week'
  }
}

export function MonthlyCalendar({
  activeDates = [],
  perfectDates = [],
  streakDays = 0,
  bestStreakDays = 0,
  onSelectDate,
}) {
  const now = new Date()
  const [viewMode, setViewMode] = useState(loadViewPref)
  const [viewYear, setViewYear] = useState(now.getFullYear())
  const [viewMonth, setViewMonth] = useState(now.getMonth())
  const [weekStart, setWeekStart] = useState(() => getWeekStart(now))

  useEffect(() => {
    try {
      window.localStorage.setItem(VIEW_PREF_KEY, viewMode)
    } catch {
      // Ignore storage errors
    }
  }, [viewMode])

  const todayKey = toDateKey(now)
  const activeSet = useMemo(() => new Set(activeDates), [activeDates])
  const perfectSet = useMemo(() => new Set(perfectDates), [perfectDates])

  const monthData = useMemo(() => {
    const firstWeekday = new Date(viewYear, viewMonth, 1).getDay()
    const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate()
    const list = []

    for (let i = 0; i < firstWeekday; i += 1) {
      list.push({ empty: true, key: `empty-${i}` })
    }

    let doneCount = 0
    for (let day = 1; day <= daysInMonth; day += 1) {
      const dt = new Date(viewYear, viewMonth, day)
      const key = toDateKey(dt)
      const done = activeSet.has(key)
      const perfect = perfectSet.has(key)
      if (done) doneCount += 1
      list.push({
        empty: false,
        key,
        day,
        shortDate: `${viewMonth + 1}/${day}`,
        done,
        perfect,
        isToday: key === todayKey,
      })
    }

    return { cells: list, doneCount }
  }, [viewYear, viewMonth, activeSet, perfectSet, todayKey])

  const weekData = useMemo(() => {
    const list = []
    let doneCount = 0
    for (let i = 0; i < 7; i += 1) {
      const dt = new Date(weekStart)
      dt.setDate(weekStart.getDate() + i)
      const key = toDateKey(dt)
      const done = activeSet.has(key)
      const perfect = perfectSet.has(key)
      if (done) doneCount += 1
      list.push({
        empty: false,
        key,
        day: dt.getDate(),
        shortDate: `${dt.getMonth() + 1}/${dt.getDate()}`,
        done,
        perfect,
        isToday: key === todayKey,
      })
    }
    const endDt = new Date(weekStart)
    endDt.setDate(weekStart.getDate() + 6)
    const rangeLabel = `${weekStart.getMonth() + 1}/${weekStart.getDate()}–${
      endDt.getMonth() + 1
    }/${endDt.getDate()}`
    return { cells: list, doneCount, rangeLabel }
  }, [weekStart, activeSet, perfectSet, todayKey])

  const handlePrev = () => {
    if (viewMode === 'week') {
      setWeekStart((prev) => {
        const next = new Date(prev)
        next.setDate(prev.getDate() - 7)
        return next
      })
    } else if (viewMonth === 0) {
      setViewYear((y) => y - 1)
      setViewMonth(11)
    } else {
      setViewMonth((m) => m - 1)
    }
  }

  const handleNext = () => {
    if (viewMode === 'week') {
      setWeekStart((prev) => {
        const next = new Date(prev)
        next.setDate(prev.getDate() + 7)
        return next
      })
    } else if (viewMonth === 11) {
      setViewYear((y) => y + 1)
      setViewMonth(0)
    } else {
      setViewMonth((m) => m + 1)
    }
  }

  const cells = viewMode === 'week' ? weekData.cells : monthData.cells
  const periodLabel =
    viewMode === 'week'
      ? weekData.rangeLabel
      : `${viewYear}/${String(viewMonth + 1).padStart(2, '0')}`

  return (
    <div className="calendar-block" aria-label="學習打卡日曆">
      <div className="calendar-head">
        <div className="calendar-nav">
          <button
            type="button"
            className="cal-nav-btn"
            aria-label={viewMode === 'week' ? '上一週' : '上個月'}
            onClick={handlePrev}
          >
            <ChevronLeft size={14} />
          </button>
          <span className="calendar-month-label">{periodLabel}</span>
          <button
            type="button"
            className="cal-nav-btn"
            aria-label={viewMode === 'week' ? '下一週' : '下個月'}
            onClick={handleNext}
          >
            <ChevronRight size={14} />
          </button>
        </div>

        <div className="cal-view-toggle" role="tablist" aria-label="日曆檢視切換">
          <button
            type="button"
            role="tab"
            aria-selected={viewMode === 'week'}
            className={`cal-view-btn ${viewMode === 'week' ? 'is-active' : ''}`}
            onClick={() => setViewMode('week')}
          >
            週
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={viewMode === 'month'}
            className={`cal-view-btn ${viewMode === 'month' ? 'is-active' : ''}`}
            onClick={() => setViewMode('month')}
          >
            月
          </button>
        </div>
      </div>

      <div className="calendar-meta">
        <span className="calendar-month-count">
          {viewMode === 'week'
            ? `本週 ${weekData.doneCount}/7 天`
            : `本月 ${monthData.doneCount} 天`}
        </span>
        <span
          className="streak-badge"
          title={`歷史最高連續 ${Math.max(bestStreakDays, streakDays)} 天`}
        >
          <Flame size={14} />
          連續 {streakDays} 天（最高 {Math.max(bestStreakDays, streakDays)}）
        </span>
      </div>

      <div className="calendar-weekdays" aria-hidden="true">
        {WEEKDAYS.map((w) => (
          <span key={w}>{w}</span>
        ))}
      </div>

      <div className={`calendar-grid ${viewMode === 'week' ? 'is-week' : ''}`}>
        {cells.map((cell) =>
          cell.empty ? (
            <span key={cell.key} className="cal-cell is-empty" />
          ) : (
            <button
              key={cell.key}
              type="button"
              className={`cal-cell is-clickable ${
                viewMode === 'week' ? 'is-week-cell' : ''
              } ${cell.done ? 'is-done' : ''} ${
                cell.perfect ? 'is-perfect' : ''
              } ${cell.isToday ? 'is-today' : ''}`}
              title={`點按查看 ${cell.key} 學習紀錄`}
              onClick={() => onSelectDate?.(cell.key)}
            >
              {viewMode === 'week' ? cell.shortDate : cell.day}
            </button>
          )
        )}
      </div>
    </div>
  )
}
