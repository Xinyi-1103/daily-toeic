import { useState, useMemo } from 'react'
import { ChevronLeft, ChevronRight, Flame } from 'lucide-react'

const WEEKDAYS = ['日', '一', '二', '三', '四', '五', '六']

function toDateKey(year, monthIdx, day) {
  const m = String(monthIdx + 1).padStart(2, '0')
  const d = String(day).padStart(2, '0')
  return `${year}-${m}-${d}`
}

export function MonthlyCalendar({
  activeDates = [],
  perfectDates = [],
  streakDays = 0,
  bestStreakDays = 0,
  onSelectDate,
}) {
  const now = new Date()
  const [viewYear, setViewYear] = useState(now.getFullYear())
  const [viewMonth, setViewMonth] = useState(now.getMonth())

  const todayKey = toDateKey(now.getFullYear(), now.getMonth(), now.getDate())
  const activeSet = useMemo(() => new Set(activeDates), [activeDates])
  const perfectSet = useMemo(() => new Set(perfectDates), [perfectDates])

  const { cells, monthDoneCount } = useMemo(() => {
    const firstWeekday = new Date(viewYear, viewMonth, 1).getDay()
    const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate()
    const list = []

    for (let i = 0; i < firstWeekday; i += 1) {
      list.push({ empty: true, key: `empty-${i}` })
    }

    let doneCount = 0
    for (let day = 1; day <= daysInMonth; day += 1) {
      const key = toDateKey(viewYear, viewMonth, day)
      const done = activeSet.has(key)
      const perfect = perfectSet.has(key)
      if (done) doneCount += 1
      list.push({
        empty: false,
        key,
        day,
        done,
        perfect,
        isToday: key === todayKey,
      })
    }

    return { cells: list, monthDoneCount: doneCount }
  }, [viewYear, viewMonth, activeSet, perfectSet, todayKey])

  const goPrevMonth = () => {
    if (viewMonth === 0) {
      setViewYear((y) => y - 1)
      setViewMonth(11)
    } else {
      setViewMonth((m) => m - 1)
    }
  }

  const goNextMonth = () => {
    if (viewMonth === 11) {
      setViewYear((y) => y + 1)
      setViewMonth(0)
    } else {
      setViewMonth((m) => m + 1)
    }
  }

  return (
    <div className="calendar-block" aria-label="每月學習打卡日曆">
      <div className="calendar-head">
        <div className="calendar-nav">
          <button
            type="button"
            className="cal-nav-btn"
            aria-label="上個月"
            onClick={goPrevMonth}
          >
            <ChevronLeft size={14} />
          </button>
          <span className="calendar-month-label">
            {viewYear}/{String(viewMonth + 1).padStart(2, '0')}
          </span>
          <button
            type="button"
            className="cal-nav-btn"
            aria-label="下個月"
            onClick={goNextMonth}
          >
            <ChevronRight size={14} />
          </button>
        </div>

        <div className="calendar-meta">
          <span className="calendar-month-count">本月 {monthDoneCount} 天</span>
          <span className="streak-badge" title={`歷史最高連續 ${Math.max(bestStreakDays, streakDays)} 天`}>
            <Flame size={14} />
            連續 {streakDays} 天（最高 {Math.max(bestStreakDays, streakDays)}）
          </span>
        </div>
      </div>

      <div className="calendar-weekdays" aria-hidden="true">
        {WEEKDAYS.map((w) => (
          <span key={w}>{w}</span>
        ))}
      </div>

      <div className="calendar-grid">
        {cells.map((cell) =>
          cell.empty ? (
            <span key={cell.key} className="cal-cell is-empty" />
          ) : (
            <button
              key={cell.key}
              type="button"
              className={`cal-cell is-clickable ${cell.done ? 'is-done' : ''} ${
                cell.perfect ? 'is-perfect' : ''
              } ${cell.isToday ? 'is-today' : ''}`}
              title={`點按查看 ${cell.key} 學習紀錄`}
              onClick={() => onSelectDate?.(cell.key)}
            >
              {cell.day}
            </button>
          )
        )}
      </div>
    </div>
  )
}
