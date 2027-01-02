import bslTslWords from './bslTslWords.json'
import shuashuaguoWords from './shuashuaguoWords.json'
import prepeduPhrases from './prepeduPhrases.json'
import extraPhrases from './extraPhrases.json'

export const VOCAB_SOURCE_META = {
  name: 'BSL 1.20 × TSL 1.2',
  fullName: 'Business Service List 1.20 & TOEIC Service List 1.2 (NGSL Project)',
  authors: 'Browne & Culligan',
  license: 'CC BY-SA 4.0',
  url: 'https://www.newgeneralservicelist.com/business-service-list',
}

// Deduplicate BSL × TSL against 刷刷鍋 1,000 words -> 405 unique advanced business words
const shuashuaguoWordSet = new Set(
  shuashuaguoWords.map((w) => w.word.toLowerCase())
)

const bslSupplementWords = bslTslWords
  .filter((w) => !shuashuaguoWordSet.has(w.word.toLowerCase()))
  .map((w, idx) => ({
    ...w,
    unit: Math.floor(idx / 45) + 1, // 405 / 45 = 9 exact units
  }))

export const TOTAL_UNIQUE_WORDS =
  shuashuaguoWords.length + bslSupplementWords.length

export const ALL_PHRASE_ITEMS = [...prepeduPhrases, ...extraPhrases]

export const VOCAB_DECKS = [
  {
    id: 'shuashuaguo',
    label: '核心1000單字',
    shortLabel: '核心 1000',
    unitNoun: '字',
    words: shuashuaguoWords,
    filterType: 'tier',
    filters: [
      { id: 'all', label: '全部分數' },
      { id: '400', label: '衝 400 分' },
      { id: '600', label: '衝 600 分' },
      { id: '800', label: '衝 800 分' },
      { id: '990', label: '衝 990 分' },
    ],
  },
  {
    id: 'bsl-tsl',
    label: '補充單字',
    shortLabel: '補充 405',
    unitNoun: '字',
    words: bslSupplementWords,
    filterType: 'category',
    filters: [
      { id: 'all', label: '全部主題' },
      { id: 'custom', label: '錯題新增' },
      { id: 'business', label: '商務經營' },
      { id: 'finance', label: '財務金融' },
      { id: 'workplace', label: '職場管理' },
      { id: 'travel', label: '採購物流' },
    ],
  },
  {
    id: 'phrases-prepedu',
    label: '必考片語',
    shortLabel: '必考片語 72',
    unitNoun: '組',
    isPhraseDeck: true,
    words: prepeduPhrases,
    filterType: 'category',
    filters: [
      { id: 'all', label: '全部主題' },
      { id: 'workplace', label: '高頻動詞' },
      { id: 'business', label: '商務辦公' },
      { id: 'travel', label: '差旅日常' },
      { id: 'finance', label: '商務慣用語' },
    ],
  },
  {
    id: 'phrases-extra',
    label: '補充片語',
    shortLabel: '補充片語 83',
    unitNoun: '組',
    isPhraseDeck: true,
    words: extraPhrases,
    filterType: 'category',
    filters: [
      { id: 'all', label: '全部主題' },
      { id: 'custom', label: '錯題新增' },
      { id: 'business', label: '商務經營' },
      { id: 'finance', label: '財務金融' },
      { id: 'workplace', label: '職場管理' },
      { id: 'travel', label: '採購物流' },
    ],
  },
]

export function matchesDeckFilter(deck, item, filterId) {
  if (filterId === 'all') return true
  if (deck.filterType === 'category') {
    return item.category === filterId
  }
  if (deck.filterType === 'tier') {
    return item.tier === filterId
  }
  return true
}

export function getDeckUnits(words) {
  const units = []
  const customWords = words.filter((w) => w.unit === 0)
  if (customWords.length > 0) {
    units.push({
      id: 0,
      label: `錯題新增（${customWords.length} 筆）`,
    })
  }
  const maxUnit = words.reduce((max, w) => Math.max(max, w.unit || 0), 0)
  for (let unitNum = 1; unitNum <= maxUnit; unitNum += 1) {
    const unitWords = words.filter((w) => w.unit === unitNum)
    if (unitWords.length === 0) continue
    const first = unitWords[0]
    const last = unitWords[unitWords.length - 1]
    const rangeHint =
      first?.order && last?.order
        ? `#${first.order}–${last.order}`
        : `${unitWords.length} 筆`
    units.push({
      id: unitNum,
      label: `Unit ${unitNum}（${rangeHint}）`,
    })
  }
  return units
}
