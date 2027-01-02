import part2Set1 from './part2Set1.json'

export const PART2_STORAGE_KEY = 'kototoeic_part2_progress_v1'

export const PART2_SETS = [
  {
    id: 'p2-set-1',
    label: '第 1 回',
    subtitle: '四國口音實戰（Q7–Q31 · 25 題）',
    audioDir: 'audio/part2/set1',
    questions: part2Set1,
  },
]

export const PART2_ACCENTS = [
  { id: 'all', label: '全部口音' },
  { id: 'US', label: '美式 US' },
  { id: 'UK', label: '英式 UK' },
  { id: 'AU', label: '澳式 AU' },
  { id: 'CA', label: '加式 CA' },
]
