import lookalikes from './similarLookalikes.json'
import synonyms from './similarSynonyms.json'

export const SIMILAR_TYPES = [
  { id: 'all', label: '全部 30 組' },
  { id: 'lookalike', label: '形近字（15 組）' },
  { id: 'synonym', label: '義近字（15 組）' },
]

export const SIMILAR_GROUPS = [...lookalikes, ...synonyms]
