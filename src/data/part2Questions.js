import part2Set1 from './part2Set1.json'
import part2Set2 from './part2Set2.json'
import part2Set3 from './part2Set3.json'
import part2Set4 from './part2Set4.json'
import part2Set5 from './part2Set5.json'

export const PART2_STORAGE_KEY = 'kototoeic_part2_progress_v1'

export const PART2_SETS = [
  {
    id: 'p2-set-1',
    label: '第 1 回',
    subtitle: '四國口音實戰基礎（Q7–Q31 · 25 題）',
    audioDir: 'audio/part2/set1',
    questions: part2Set1,
  },
  {
    id: 'p2-set-2',
    label: '第 2 回',
    subtitle: '辦公室行政與人資會議（Q7–Q31 · 25 題）',
    audioDir: 'audio/part2/set2',
    questions: part2Set2,
  },
  {
    id: 'p2-set-3',
    label: '第 3 回',
    subtitle: '差旅交通與活動籌辦（Q7–Q31 · 25 題）',
    audioDir: 'audio/part2/set3',
    questions: part2Set3,
  },
  {
    id: 'p2-set-4',
    label: '第 4 回',
    subtitle: '客服採購與財務報銷（Q7–Q31 · 25 題）',
    audioDir: 'audio/part2/set4',
    questions: part2Set4,
  },
  {
    id: 'p2-set-5',
    label: '第 5 回',
    subtitle: '高分衝刺與間接回答陷阱（Q7–Q31 · 25 題）',
    audioDir: 'audio/part2/set5',
    questions: part2Set5,
  },
]

export const PART2_ACCENTS = [
  { id: 'all', label: '全部口音' },
  { id: 'US', label: '美式 US' },
  { id: 'UK', label: '英式 UK' },
  { id: 'AU', label: '澳式 AU' },
  { id: 'CA', label: '加式 CA' },
]
