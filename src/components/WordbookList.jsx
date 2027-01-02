import { useState, useMemo, useEffect } from 'react'
import { Volume2, Search } from 'lucide-react'
import { speakEnglish } from '../utils/speech'

const PAGE_SIZE = 60

export function WordbookList({ words, wordStatus }) {
  const [query, setQuery] = useState('')
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE)

  useEffect(() => {
    setVisibleCount(PAGE_SIZE)
  }, [words.length, query])

  const filteredWords = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return words
    return words.filter(
      (item) =>
        item.word.toLowerCase().includes(q) ||
        item.meaning.toLowerCase().includes(q)
    )
  }, [words, query])

  const shownWords = filteredWords.slice(0, visibleCount)
  const remaining = filteredWords.length - shownWords.length

  return (
    <section className="stage-panel" aria-label="單字總覽清單">
      <div className="search-bar">
        <Search size={16} className="search-icon" />
        <input
          type="search"
          className="search-input"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="搜尋英文單字或中文意思..."
          aria-label="搜尋單字"
        />
        <span className="search-count">{filteredWords.length} 字</span>
      </div>

      {shownWords.length === 0 ? (
        <div className="empty-state">
          <p>找不到符合條件的單字。</p>
        </div>
      ) : (
        <>
          <div className="wordbook-grid">
            {shownWords.map((item) => {
              const status = wordStatus[item.id]
              return (
                <article key={item.id} className="word-row-card">
                  <div className="word-row-top">
                    <div className="word-row-title">
                      <span className="word-row-en">{item.word}</span>
                      <span className="pos-label">{item.partOfSpeech}</span>
                      {item.isCustom ? (
                        <span className="tag-badge is-bsl">錯題新增</span>
                      ) : (
                        item.isPhrase && (
                          <span className="tag-badge is-bsl">重點片語</span>
                        )
                      )}
                      {item.order && (
                        <span className="tag-badge is-bsl">#{item.order}</span>
                      )}
                      {item.bslRank && (
                        <span className="tag-badge is-bsl">BSL #{item.bslRank}</span>
                      )}
                      {item.tier && (
                        <span className="tag-badge is-level">{item.level}</span>
                      )}
                      {status === 'mastered' && (
                        <span className="tag-badge is-mastered">已學會</span>
                      )}
                      {status === 'review' && (
                        <span className="tag-badge is-review">待複習</span>
                      )}
                    </div>

                    <button
                      type="button"
                      className="mini-audio-btn"
                      aria-label={`發音 ${item.word}`}
                      onClick={() => speakEnglish(item.word)}
                    >
                      <Volume2 size={15} />
                    </button>
                  </div>

                  <div className="word-row-zh">{item.meaning}</div>
                  <p className="word-row-example">{item.example}</p>
                </article>
              )
            })}
          </div>

          {remaining > 0 && (
            <div className="load-more-row">
              <button
                type="button"
                className="pill-btn"
                onClick={() => setVisibleCount((c) => c + PAGE_SIZE)}
              >
                顯示更多單字（剩餘 {remaining} 字）
              </button>
            </div>
          )}
        </>
      )}
    </section>
  )
}
