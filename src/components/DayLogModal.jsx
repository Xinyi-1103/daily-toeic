import { useMemo } from 'react'
import {
  X,
  Calendar,
  Volume2,
  Bookmark,
  Droplets,
  Cookie,
  Package,
  Sparkles,
  Wand2,
} from 'lucide-react'
import { PART2_SETS } from '../data/part2Questions'
import { PART5_SETS } from '../data/part5Questions'
import { PART6_SETS } from '../data/part6Questions'
import { speakEnglish } from '../utils/speech'

function formatDateHeading(dateKey) {
  const [y, m, d] = dateKey.split('-').map(Number)
  const dt = new Date(y, m - 1, d)
  const weekdays = ['日', '一', '二', '三', '四', '五', '六']
  return `${y} 年 ${m} 月 ${d} 日（${weekdays[dt.getDay()]}）`
}

export function DayLogModal({
  dateKey,
  log,
  hasCheckIn,
  catName,
  allItemsMap,
  wordStatus,
  onToggleReviewStatus,
  onClose,
}) {
  const wordItems = useMemo(() => {
    const ids = log?.wordIds || []
    return ids
      .map((id) => allItemsMap.get(id))
      .filter(Boolean)
  }, [log, allItemsMap])

  const phraseItems = useMemo(() => {
    const ids = log?.phraseIds || []
    return ids
      .map((id) => allItemsMap.get(id))
      .filter(Boolean)
  }, [log, allItemsMap])

  const part2Summary = useMemo(() => {
    const ids = new Set(log?.part2Ids || [])
    if (ids.size === 0) return []
    const groups = []
    for (const set of PART2_SETS) {
      const matched = set.questions.filter((q) => ids.has(q.id))
      if (matched.length > 0) {
        groups.push({
          setId: set.id,
          label: set.label,
          subtitle: set.subtitle,
          count: matched.length,
          total: set.questions.length,
        })
      }
    }
    return groups
  }, [log])

  const part5Summary = useMemo(() => {
    const ids = new Set(log?.part5Ids || [])
    if (ids.size === 0) return []
    const groups = []
    for (const set of PART5_SETS) {
      const matched = set.questions
        .map((q, idx) => ({ q, pos: idx + 1 }))
        .filter(({ q }) => ids.has(q.id))
      if (matched.length > 0) {
        groups.push({
          setId: set.id,
          label: set.label,
          subtitle: set.subtitle,
          count: matched.length,
          numbers: matched.map((m) => m.pos),
        })
      }
    }
    return groups
  }, [log])

  const part6Summary = useMemo(() => {
    const ids = new Set(log?.part6Ids || [])
    if (ids.size === 0) return []
    const groups = []
    for (const set of PART6_SETS) {
      const matched = set.passages.filter((p) => ids.has(p.id))
      if (matched.length > 0) {
        groups.push({
          setId: set.id,
          label: set.label,
          subtitle: set.subtitle,
          count: matched.length,
        })
      }
    }
    return groups
  }, [log])

  const wordGoal = log?.wordGoal || 10
  const phraseGoal = log?.phraseGoal || 5
  const part2Goal = log?.part2Goal ?? 10
  const rawP5 = log?.part5Goal ?? 15
  const part5Goal = rawP5 > 0 && rawP5 <= 10 ? Math.round(rawP5 * 30) : rawP5
  const rawP6 = log?.part6Goal ?? 2
  const part6Goal =
    rawP6 > 0 && rawP6 <= 1.5 && rawP6 % 1 !== 0 ? Math.round(rawP6 * 4) : rawP6
  const wordCount = (log?.wordIds || []).length
  const phraseCount = (log?.phraseIds || []).length
  const part2QCount = (log?.part2Ids || []).length
  const part5QCount = (log?.part5Ids || []).length
  const part6PCount = (log?.part6Ids || []).length

  const hasDetail =
    Boolean(log) &&
    (wordCount > 0 ||
      phraseCount > 0 ||
      part2QCount > 0 ||
      part5QCount > 0 ||
      part6PCount > 0 ||
      log.catWatered ||
      (log.catFedTier || 0) > 0 ||
      log.catPlayedWand)

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label={`${dateKey} 學習紀錄`}
      onClick={onClose}
    >
      <div
        className="modal-panel day-log-modal"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="modal-header">
          <div className="modal-title-group">
            <Calendar size={18} />
            <h2>{formatDateHeading(dateKey)}</h2>
          </div>
          <button
            type="button"
            className="mini-audio-btn"
            aria-label="關閉視窗"
            onClick={onClose}
          >
            <X size={16} />
          </button>
        </div>

        {!hasDetail ? (
          <div className="day-log-empty">
            <p>
              {hasCheckIn
                ? '這一天有學習打卡紀錄（詳細明細功能啟用前的歷史打卡）。'
                : '這一天沒有學習紀錄。'}
            </p>
          </div>
        ) : (
          <div className="day-log-body">
            {/* 1. Three Daily Goals Snapshot */}
            <div className="day-log-section">
              <span className="sync-section-label">當日目標達成狀況</span>
              <div className="dual-goals-grid">
                <div className="goal-bar-item">
                  <div className="goal-bar-row">
                    <span className="goal-bar-name">單字</span>
                    <span
                      className={`daily-goal-count ${
                        wordCount >= wordGoal ? 'is-done' : ''
                      }`}
                    >
                      {wordCount}/{wordGoal} 字
                    </span>
                  </div>
                  <div className="progress-track">
                    <div
                      className={`progress-fill ${
                        wordCount >= wordGoal ? 'is-done' : ''
                      }`}
                      style={{
                        transform: `scaleX(${Math.min(1, wordCount / wordGoal)})`,
                      }}
                    />
                  </div>
                </div>

                <div className="goal-bar-item">
                  <div className="goal-bar-row">
                    <span className="goal-bar-name">片語</span>
                    <span
                      className={`daily-goal-count ${
                        phraseCount >= phraseGoal ? 'is-done' : ''
                      }`}
                    >
                      {phraseCount}/{phraseGoal} 組
                    </span>
                  </div>
                  <div className="progress-track">
                    <div
                      className={`progress-fill ${
                        phraseCount >= phraseGoal ? 'is-done' : ''
                      }`}
                      style={{
                        transform: `scaleX(${Math.min(
                          1,
                          phraseCount / phraseGoal
                        )})`,
                      }}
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
                          : part2QCount >= part2Goal
                            ? 'is-done'
                            : ''
                      }`}
                    >
                      {part2Goal === 0
                        ? part2QCount > 0
                          ? `額外練習 ${part2QCount} 題`
                          : '當日休息'
                        : `${part2QCount}/${part2Goal} 題`}
                    </span>
                  </div>
                  <div className="progress-track">
                    <div
                      className={`progress-fill ${
                        part2Goal > 0 && part2QCount >= part2Goal
                          ? 'is-done'
                          : ''
                      }`}
                      style={{
                        transform: `scaleX(${
                          part2Goal > 0
                            ? Math.min(1, part2QCount / part2Goal)
                            : 0
                        })`,
                      }}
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
                          : part5QCount >= part5Goal
                            ? 'is-done'
                            : ''
                      }`}
                    >
                      {part5Goal === 0
                        ? part5QCount > 0
                          ? `額外練習 ${part5QCount} 題`
                          : '當日休息'
                        : `${part5QCount}/${part5Goal} 題`}
                    </span>
                  </div>
                  <div className="progress-track">
                    <div
                      className={`progress-fill ${
                        part5Goal > 0 && part5QCount >= part5Goal
                          ? 'is-done'
                          : ''
                      }`}
                      style={{
                        transform: `scaleX(${
                          part5Goal > 0
                            ? Math.min(1, part5QCount / part5Goal)
                            : 0
                        })`,
                      }}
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
                          : part6PCount >= part6Goal
                            ? 'is-done'
                            : ''
                      }`}
                    >
                      {part6Goal === 0
                        ? part6PCount > 0
                          ? `額外練習 ${part6PCount} 篇`
                          : '當日休息'
                        : `${part6PCount}/${part6Goal} 篇`}
                    </span>
                  </div>
                  <div className="progress-track">
                    <div
                      className={`progress-fill ${
                        part6Goal > 0 && part6PCount >= part6Goal
                          ? 'is-done'
                          : ''
                      }`}
                      style={{
                        transform: `scaleX(${
                          part6Goal > 0
                            ? Math.min(1, part6PCount / part6Goal)
                            : 0
                        })`,
                      }}
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* 2. Cat Feeding Record */}
            <div className="day-log-section">
              <span className="sync-section-label">
                {catName || '小貓'} 當日互動紀錄
              </span>
              <div className="day-cat-strip is-five">
                <span
                  className={`day-cat-chip ${log.catWatered ? 'is-done' : ''}`}
                >
                  <Droplets size={14} />
                  {log.catWatered ? '已喝水' : '未喝水'}
                </span>
                <span
                  className={`day-cat-chip ${
                    (log.catFedTier || 0) >= 1 ? 'is-done' : ''
                  }`}
                >
                  <Cookie size={14} />
                  {(log.catFedTier || 0) >= 1 ? '已吃乾糧' : '未餵乾糧'}
                </span>
                <span
                  className={`day-cat-chip ${
                    (log.catFedTier || 0) >= 2 ? 'is-done' : ''
                  }`}
                >
                  <Package size={14} />
                  {(log.catFedTier || 0) >= 2 ? '已吃罐頭' : '未餵罐頭'}
                </span>
                <span
                  className={`day-cat-chip ${
                    (log.catFedTier || 0) >= 3 ? 'is-done' : ''
                  }`}
                >
                  <Sparkles size={14} />
                  {(log.catFedTier || 0) >= 3 ? '已吃肉泥' : '未餵肉泥'}
                </span>
                <span
                  className={`day-cat-chip ${
                    log.catPlayedWand ? 'is-done' : ''
                  }`}
                >
                  <Wand2 size={14} />
                  {log.catPlayedWand ? '已玩逗貓棒' : '未玩逗貓棒'}
                </span>
              </div>
            </div>

            {/* 3a. Part 2 Sets Done */}
            {part2Summary.length > 0 && (
              <div className="day-log-section">
                <span className="sync-section-label">
                  Part 2 聽力練習（共 {part2QCount} 題）
                </span>
                <div className="day-part5-list">
                  {part2Summary.map((grp) => (
                    <div key={grp.setId} className="day-part5-row">
                      <div>
                        <span className="day-item-word">{grp.label}</span>
                        <span className="day-item-sub"> {grp.subtitle}</span>
                      </div>
                      <span className="tag-badge is-bsl">
                        已完成 {grp.count} / {grp.total} 題
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* 3b. Part 6 Passages Done */}
            {part6Summary.length > 0 && (
              <div className="day-log-section">
                <span className="sync-section-label">
                  Part 6 短文練習（共 {part6PCount} 篇）
                </span>
                <div className="day-part5-list">
                  {part6Summary.map((grp) => (
                    <div key={grp.setId} className="day-part5-row">
                      <div>
                        <span className="day-item-word">{grp.label}</span>
                        <span className="day-item-sub"> {grp.subtitle}</span>
                      </div>
                      <span className="tag-badge is-bsl">
                        已完成 {grp.count} / 4 篇
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* 3. Part 5 Sets Done */}
            {part5Summary.length > 0 && (
              <div className="day-log-section">
                <span className="sync-section-label">
                  Part 5 練習（共 {part5QCount} 題）
                </span>
                <div className="day-part5-list">
                  {part5Summary.map((grp) => (
                    <div key={grp.setId} className="day-part5-row">
                      <div>
                        <span className="day-item-word">{grp.label}</span>
                        <span className="day-item-sub"> {grp.subtitle}</span>
                      </div>
                      <span className="tag-badge is-bsl">
                        {grp.count} 題（#{grp.numbers[0]}
                        {grp.numbers.length > 1
                          ? `–#${grp.numbers[grp.numbers.length - 1]}`
                          : ''}
                        ）
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* 4. Practiced Words */}
            {wordItems.length > 0 && (
              <div className="day-log-section">
                <span className="sync-section-label">
                  練習過的單字（{wordItems.length} 字）
                </span>
                <div className="day-items-list">
                  {wordItems.map((item) => {
                    const isReview = wordStatus[item.id] === 'review'
                    return (
                      <div key={item.id} className="day-item-row">
                        <div className="day-item-copy">
                          <span className="day-item-word">{item.word}</span>
                          <span className="day-item-meaning">
                            {item.meaning}
                          </span>
                        </div>
                        <div className="day-item-actions">
                          <button
                            type="button"
                            className="mini-audio-btn"
                            aria-label={`發音 ${item.word}`}
                            onClick={() => speakEnglish(item.word)}
                          >
                            <Volume2 size={14} />
                          </button>
                          <button
                            type="button"
                            className={`day-review-btn ${
                              isReview ? 'is-active' : ''
                            }`}
                            onClick={() => onToggleReviewStatus(item.id)}
                          >
                            <Bookmark size={13} />
                            {isReview ? '待複習中' : '加待複習'}
                          </button>
                        </div>
                      </div>
                    )
                  })}
                </div>
              </div>
            )}

            {/* 5. Practiced Phrases */}
            {phraseItems.length > 0 && (
              <div className="day-log-section">
                <span className="sync-section-label">
                  練習過的片語（{phraseItems.length} 組）
                </span>
                <div className="day-items-list">
                  {phraseItems.map((item) => {
                    const isReview = wordStatus[item.id] === 'review'
                    return (
                      <div key={item.id} className="day-item-row">
                        <div className="day-item-copy">
                          <span className="day-item-word">{item.word}</span>
                          <span className="day-item-meaning">
                            {item.meaning}
                          </span>
                        </div>
                        <div className="day-item-actions">
                          <button
                            type="button"
                            className="mini-audio-btn"
                            aria-label={`發音 ${item.word}`}
                            onClick={() => speakEnglish(item.word)}
                          >
                            <Volume2 size={14} />
                          </button>
                          <button
                            type="button"
                            className={`day-review-btn ${
                              isReview ? 'is-active' : ''
                            }`}
                            onClick={() => onToggleReviewStatus(item.id)}
                          >
                            <Bookmark size={13} />
                            {isReview ? '待複習中' : '加待複習'}
                          </button>
                        </div>
                      </div>
                    )
                  })}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  )
}
