import { useState, useEffect } from 'react'
import {
  Droplets,
  Cookie,
  Package,
  Sparkles,
  Pencil,
  Check,
  HeartHandshake,
  AlertTriangle,
  Wand2,
} from 'lucide-react'

function MinimalCatSvg({ mood }) {
  // Minimalist dark-mode line-art cat using CSS tokens only
  const isDead = mood === 'dead'
  const isWand = mood === 'wand'
  const isBliss = mood === 'puree' || isWand
  const isHappy = mood === 'canned' || mood === 'kibble' || mood === 'watered'
  const isThirsty = mood === 'thirsty'

  return (
    <svg
      className={`cat-svg is-${mood}`}
      viewBox="0 0 112 96"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      {/* Subtle ground line */}
      <line
        x1="16"
        y1="84"
        x2="96"
        y2="84"
        stroke="var(--color-rule-2)"
        strokeWidth="1.5"
        strokeLinecap="round"
      />

      {isDead ? (
        <>
          {/* Memorial silhouette */}
          <path
            d="M36 84V52C36 39 46 30 56 30C66 30 76 39 76 52V84"
            stroke="var(--color-muted)"
            strokeWidth="1.75"
          />
          <path
            d="M46 47L51 52M51 47L46 52M61 47L66 52M66 47L61 52"
            stroke="var(--color-muted)"
            strokeWidth="1.6"
            strokeLinecap="round"
          />
          <path
            d="M52 60H60"
            stroke="var(--color-muted)"
            strokeWidth="1.6"
            strokeLinecap="round"
          />
        </>
      ) : (
        <>
          {/* Tail */}
          <path
            d="M78 76C89 76 94 67 90 58C87 52 82 54 83 59"
            stroke="var(--color-ink-2)"
            strokeWidth="2"
            strokeLinecap="round"
          />

          {/* Body */}
          <path
            d="M34 83C34 65 42 54 56 54C70 54 78 65 78 83"
            fill="var(--color-paper-3)"
            stroke="var(--color-ink)"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />

          {/* Ears & Head */}
          <path
            d="M36 44L33 22L47 31C50 30 53 29.5 56 29.5C59 29.5 62 30 65 31L79 22L76 44C78 49 77 56 71 60C67 63 62 64 56 64C50 64 45 63 41 60C35 56 34 49 36 44Z"
            fill="var(--color-paper-2)"
            stroke="var(--color-ink)"
            strokeWidth="2"
            strokeLinejoin="round"
          />

          {/* Inner ears */}
          <path
            d="M38.5 34L37.5 27L43.5 31.5"
            stroke="var(--color-accent)"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M73.5 34L74.5 27L68.5 31.5"
            stroke="var(--color-accent)"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />

          {/* Eyes */}
          {isBliss || isHappy ? (
            <>
              <path
                d="M44 46C45.5 43.2 49.5 43.2 51 46"
                stroke="var(--color-ink)"
                strokeWidth="2"
                strokeLinecap="round"
              />
              <path
                d="M61 46C62.5 43.2 66.5 43.2 68 46"
                stroke="var(--color-ink)"
                strokeWidth="2"
                strokeLinecap="round"
              />
            </>
          ) : isThirsty ? (
            <>
              <circle cx="47.5" cy="46.5" r="2.2" fill="var(--color-ink)" />
              <circle cx="64.5" cy="46.5" r="2.2" fill="var(--color-ink)" />
              <path
                d="M43 41.5L51 43.5M69 41.5L61 43.5"
                stroke="var(--color-bad)"
                strokeWidth="1.6"
                strokeLinecap="round"
              />
            </>
          ) : (
            <>
              <circle cx="47.5" cy="45.5" r="2.3" fill="var(--color-ink)" />
              <circle cx="64.5" cy="45.5" r="2.3" fill="var(--color-ink)" />
            </>
          )}

          {/* Nose & Mouth */}
          <path
            d="M54.5 50.5L56 52L57.5 50.5"
            stroke="var(--color-accent)"
            strokeWidth="1.6"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          {isThirsty ? (
            <path
              d="M52 56C54 54.5 58 54.5 60 56"
              stroke="var(--color-muted)"
              strokeWidth="1.6"
              strokeLinecap="round"
            />
          ) : (
            <path
              d="M51 54.2C52.5 56 54.5 56 56 54.4C57.5 56 59.5 56 61 54.2"
              stroke="var(--color-ink-2)"
              strokeWidth="1.6"
              strokeLinecap="round"
            />
          )}

          {/* Whiskers */}
          <path
            d="M31 48H39M30 53H39M73 48H81M73 53H82"
            stroke="var(--color-rule-2)"
            strokeWidth="1.4"
            strokeLinecap="round"
          />

          {/* Sparkle for puree / top treat */}
          {isBliss && !isWand && (
            <path
              d="M88 22L90 26L94 28L90 30L88 34L86 30L82 28L86 26L88 22Z"
              fill="var(--color-accent)"
            />
          )}

          {/* Animated feather teaser wand when playing! */}
          {isWand && (
            <g className="cat-wand-group">
              <path
                d="M104 8L82 24"
                stroke="var(--color-accent)"
                strokeWidth="2"
                strokeLinecap="round"
              />
              <path
                d="M82 24C79 30 81 36 86 39"
                stroke="var(--color-muted)"
                strokeWidth="1.2"
                strokeDasharray="2 2"
              />
              <path
                d="M86 39C90 34 96 36 93 42C90 46 84 44 86 39Z"
                fill="var(--color-accent)"
                stroke="var(--color-ink)"
                strokeWidth="1.2"
              />
              <path
                d="M22 22L24 26L28 28L24 30L22 34L20 30L16 28L20 26L22 22Z"
                fill="var(--color-cool)"
              />
            </g>
          )}

          {/* Water drop icon when hydrated */}
          {mood === 'watered' && (
            <path
              d="M23 26C23 26 27 31 27 34C27 36.2 25.2 38 23 38C20.8 38 19 36.2 19 34C19 31 23 26 23 26Z"
              stroke="var(--color-cool)"
              strokeWidth="1.6"
              fill="var(--color-cool-soft)"
            />
          )}
        </>
      )}
    </svg>
  )
}

export function CatCompanion({
  catState,
  hasPracticedToday,
  goalsCompletedCount,
  activeGoalsTotal = 4,
  daysSinceWater,
  daysLeftBeforeCrisis,
  companionDays,
  onWater,
  onFeed,
  onPlayWand,
  onRename,
  onAdoptNew,
}) {
  const [editingName, setEditingName] = useState(false)
  const [nameDraft, setNameDraft] = useState(catState.name)
  const [adoptName, setAdoptName] = useState('')
  const [wandSeconds, setWandSeconds] = useState(0)

  useEffect(() => {
    if (wandSeconds <= 0) return undefined
    const id = window.setInterval(() => {
      setWandSeconds((prev) => (prev <= 1 ? 0 : prev - 1))
    }, 1000)
    return () => window.clearInterval(id)
  }, [wandSeconds])

  const formatWandTime = (sec) => {
    const m = String(Math.floor(sec / 60)).padStart(2, '0')
    const s = String(sec % 60).padStart(2, '0')
    return `${m}:${s}`
  }

  const handleStartWand = () => {
    if (wandSeconds > 0) return
    setWandSeconds(180) // 3 minutes = 180 seconds
    onPlayWand?.()
  }

  const handleSaveName = (e) => {
    e.preventDefault()
    onRename(nameDraft)
    setEditingName(false)
  }

  const handleAdopt = (e) => {
    e.preventDefault()
    onAdoptNew(adoptName || '麻糬')
    setAdoptName('')
  }

  if (!catState.alive) {
    return (
      <section className="cat-card is-memorial" aria-label="伴讀小貓狀態">
        <div className="cat-visual">
          <MinimalCatSvg mood="dead" />
        </div>
        <div className="cat-info">
          <div className="cat-title-row">
            <h2 className="cat-name">{catState.name} 離開去當小天使了</h2>
            <span className="tag-badge is-wrong-badge">連續 7 天未喝水</span>
          </div>
          <p className="cat-message">
            因為連續 7 天沒有幫牠倒水，目前的連續打卡天數已歸零（你的最高連續紀錄、歷史日曆日誌、單字熟練度與 Part 5 作答紀錄皆仍保留）。重新領養一隻新小貓，今天再出發吧！
          </p>
          <form className="cat-adopt-form" onSubmit={handleAdopt}>
            <input
              type="text"
              maxLength={12}
              className="sync-token-input cat-name-input"
              value={adoptName}
              onChange={(e) => setAdoptName(e.target.value)}
              placeholder="幫新小貓取個名字（預設：麻糬）"
              aria-label="新小貓名字"
            />
            <button type="submit" className="primary-btn">
              <HeartHandshake size={15} />
              領養第 {(catState.generation || 1) + 1} 代小貓
            </button>
          </form>
        </div>
      </section>
    )
  }

  const fedTier = catState.todayFedTier || 0
  const isPlayingWand = wandSeconds > 0
  const allGoalsDone =
    activeGoalsTotal > 0 && goalsCompletedCount >= activeGoalsTotal
  const cannedReq = Math.min(2, activeGoalsTotal)
  const pureeReq = Math.min(3, activeGoalsTotal)

  let mood = 'waiting'
  let message = '今天還沒喝水喔！完成任一題練習即可幫我倒水。'

  if (isPlayingWand) {
    mood = 'wand'
    message = `正在開心地追著逗貓棒玩耍！（剩餘 ${formatWandTime(wandSeconds)}）`
  } else if (catState.todayPlayedWand) {
    mood = 'puree'
    message = `今日 ${activeGoalsTotal} 項目標全破關，還玩了 3 分鐘逗貓棒超開心！`
  } else if (fedTier >= 3) {
    mood = 'puree'
    message = allGoalsDone
      ? `${activeGoalsTotal} 項目標全達標！可以點「玩逗貓棒」陪我玩 3 分鐘喔！`
      : `吃到最愛的肉泥超幸福！達成全部 ${activeGoalsTotal} 項目標還能解鎖 3 分鐘逗貓棒。`
  } else if (fedTier === 2) {
    mood = 'canned'
    message = allGoalsDone
      ? '罐頭好好吃！今天已全數達標，可以接著餵肉泥跟玩逗貓棒囉！'
      : `罐頭好好吃！再完成第 ${pureeReq} 項目標就能解鎖肉泥。`
  } else if (fedTier === 1) {
    mood = 'kibble'
    message = `嚼乾糧補充體力中！完成 ${cannedReq} 項目標可以升級罐頭。`
  } else if (catState.todayWatered) {
    mood = 'watered'
    message = '喝飽水了！完成每日目標就能解鎖乾糧、罐頭、肉泥與逗貓棒。'
  } else if (daysSinceWater >= 4) {
    mood = 'thirsty'
    message = `好口渴…再 ${daysLeftBeforeCrisis} 天沒喝水就會有危險，快練習幫我倒水！`
  } else if (hasPracticedToday) {
    mood = 'waiting'
    message = '你今天已經打卡囉！快點右邊的「倒水」給我喝水吧。'
  }

  const canWater = hasPracticedToday && !catState.todayWatered
  const canKibble = goalsCompletedCount >= 1 && fedTier < 1
  const canCanned = (goalsCompletedCount >= 2 || allGoalsDone) && fedTier < 2
  const canPuree = (goalsCompletedCount >= 3 || allGoalsDone) && fedTier < 3
  const canWand = allGoalsDone && !isPlayingWand

  return (
    <section className="cat-card" aria-label="伴讀小貓任務">
      <div className="cat-visual">
        <MinimalCatSvg mood={mood} />
      </div>

      <div className="cat-info">
        <div className="cat-title-row">
          {editingName ? (
            <form className="cat-rename-form" onSubmit={handleSaveName}>
              <input
                type="text"
                maxLength={12}
                className="cat-inline-input"
                value={nameDraft}
                onChange={(e) => setNameDraft(e.target.value)}
                aria-label="修改小貓名字"
                autoFocus
              />
              <button type="submit" className="goal-save-btn">
                <Check size={13} />
              </button>
            </form>
          ) : (
            <div className="cat-name-group">
              <h2 className="cat-name">{catState.name}</h2>
              <button
                type="button"
                className="cat-edit-icon"
                aria-label="幫小貓改名"
                onClick={() => {
                  setNameDraft(catState.name)
                  setEditingName(true)
                }}
              >
                <Pencil size={13} />
              </button>
            </div>
          )}

          <div className="cat-badges">
            <span className="tag-badge">陪伴第 {companionDays} 天</span>
            <span
              className={`tag-badge ${
                daysLeftBeforeCrisis <= 2
                  ? 'is-danger-badge'
                  : catState.todayWatered
                    ? 'is-mastered'
                    : 'is-review'
              }`}
            >
              {daysLeftBeforeCrisis <= 2 && <AlertTriangle size={12} />}
              {catState.todayWatered
                ? '今日已喝水'
                : `缺水危機剩 ${daysLeftBeforeCrisis} 天`}
            </span>
          </div>
        </div>

        <p className="cat-message">{message}</p>

        <div className="cat-actions" role="group" aria-label="給水與餵食小貓">
          <button
            type="button"
            disabled={!canWater}
            className={`cat-action-btn ${
              catState.todayWatered
                ? 'is-done'
                : canWater
                  ? 'is-ready-cool'
                  : ''
            }`}
            onClick={onWater}
            title="今日有練習（打卡）即可倒水"
          >
            <Droplets size={15} />
            <span>{catState.todayWatered ? '已喝水' : '倒水'}</span>
            <small>打卡</small>
          </button>

          <button
            type="button"
            disabled={!canKibble}
            className={`cat-action-btn ${
              fedTier >= 1 ? 'is-done' : canKibble ? 'is-ready' : ''
            }`}
            onClick={() => onFeed(1)}
            title="完成任 1 項每日目標即可餵乾糧"
          >
            <Cookie size={15} />
            <span>{fedTier >= 1 ? '已吃乾糧' : '餵乾糧'}</span>
            <small>1 項目標</small>
          </button>

          <button
            type="button"
            disabled={!canCanned}
            className={`cat-action-btn ${
              fedTier >= 2 ? 'is-done' : canCanned ? 'is-ready' : ''
            }`}
            onClick={() => onFeed(2)}
            title={`完成 ${cannedReq} 項每日目標即可餵罐頭`}
          >
            <Package size={15} />
            <span>{fedTier >= 2 ? '已吃罐頭' : '餵罐頭'}</span>
            <small>{cannedReq} 項目標</small>
          </button>

          <button
            type="button"
            disabled={!canPuree}
            className={`cat-action-btn ${
              fedTier >= 3 ? 'is-done' : canPuree ? 'is-ready' : ''
            }`}
            onClick={() => onFeed(3)}
            title={`完成 ${pureeReq} 項每日目標即可餵肉泥`}
          >
            <Sparkles size={15} />
            <span>{fedTier >= 3 ? '已吃肉泥' : '餵肉泥'}</span>
            <small>
              {pureeReq === activeGoalsTotal && activeGoalsTotal < 4
                ? `${activeGoalsTotal} 項全滿`
                : `${pureeReq} 項目標`}
            </small>
          </button>

          <button
            type="button"
            disabled={!canWand}
            className={`cat-action-btn ${
              isPlayingWand
                ? 'is-playing-wand'
                : catState.todayPlayedWand
                  ? 'is-done'
                  : canWand
                    ? 'is-ready'
                    : ''
            }`}
            onClick={handleStartWand}
            title={`${activeGoalsTotal} 項每日目標全達成即可玩 3 分鐘逗貓棒`}
          >
            <Wand2 size={15} />
            <span>
              {isPlayingWand
                ? formatWandTime(wandSeconds)
                : catState.todayPlayedWand
                  ? '再玩逗貓棒'
                  : '逗貓棒'}
            </span>
            <small>{activeGoalsTotal} 項全滿</small>
          </button>
        </div>
      </div>
    </section>
  )
}
