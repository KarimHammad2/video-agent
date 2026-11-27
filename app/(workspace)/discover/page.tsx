'use client'

import Link from 'next/link'
import { useRouter, useSearchParams } from 'next/navigation'
import { Suspense, useEffect, useState } from 'react'
import { Loader2, Search } from 'lucide-react'
import { useArchive } from '@/lib/archive-context'
import { RECENT_SEARCHES, SUGGESTED_SEARCHES } from '@/lib/mock-data'
import { SearchStage } from '@/components/discover/search-stage'
import { formatMomentRange, searchArchive } from '@/lib/search'

export default function DiscoverPage() {
  return (
    <Suspense fallback={<div className="archive-loading">Loading discover…</div>}>
      <DiscoverPageInner />
    </Suspense>
  )
}

function DiscoverPageInner() {
  const router = useRouter()
  const params = useSearchParams()
  const { pushRecentSearch } = useArchive()
  const [query, setQuery] = useState(params.get('q') ?? '')
  const [loading, setLoading] = useState(false)
  const [submitted, setSubmitted] = useState(params.get('q') ?? '')

  useEffect(() => {
    const q = params.get('q')
    if (q) {
      setQuery(q)
      setSubmitted(q)
    }
  }, [params])

  const urlQuery = params.get('q')?.trim() ?? ''
  const activeQuery = (submitted || urlQuery).trim()
  const results = activeQuery ? searchArchive(activeQuery) : null

  const runSearch = (value: string) => {
    const trimmed = value.trim()
    if (!trimmed) return
    setLoading(true)
    setSubmitted(trimmed)
    pushRecentSearch(trimmed)
    router.replace(`/discover?q=${encodeURIComponent(trimmed)}`)
    setTimeout(() => setLoading(false), 650)
  }

  const cinema = Boolean(results && !loading && activeQuery)

  return (
    <div className={`discover-page ${cinema ? 'discover-page--cinema' : ''}`}>
      {!cinema && (
        <header className="discover-hero">
          <div className="eyebrow">
            <span className="eyebrow-line" /> DISCOVER
          </div>
          <h1>Find anything in your archive</h1>
          <form
            className="discover-search"
            onSubmit={(e) => {
              e.preventDefault()
              runSearch(query)
            }}
          >
            <Search size={18} />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Find anything in your archive..."
              aria-label="Natural language search"
            />
            <button type="submit">Search</button>
          </form>
          <div className="discover-suggestions">
            <div>
              <small>Recent</small>
              {RECENT_SEARCHES.map((s) => (
                <button key={s} type="button" onClick={() => runSearch(s)}>
                  {s}
                </button>
              ))}
            </div>
            <div>
              <small>Suggested</small>
              {SUGGESTED_SEARCHES.map((s) => (
                <button key={s} type="button" onClick={() => runSearch(s)}>
                  {s}
                </button>
              ))}
            </div>
          </div>
        </header>
      )}

      {loading && (
        <DiscoverLoadingRow />
      )}

      {results && !loading && (
        <section className="discover-results discover-results--cinema">
          {!cinema && (
            <div className="concept-chips" style={{ padding: '0 30px 12px' }}>
              {results.interpretation.relatedConcepts.map((c) => (
                <span key={c}>{c}</span>
              ))}
            </div>
          )}

          <SearchStage
            assets={results.assets}
            query={submitted}
            summary={results.interpretation.summary}
            onQueryChange={setQuery}
            onSearch={runSearch}
          />

          {results.moments.length > 0 && (
            <DiscoverMomentsSection results={results} />
          )}
        </section>
      )}
    </div>
  )
}

function DiscoverLoadingRow() {
  return (
    <p className="discover-loading">
      <Loader2 className="spin" size={16} /> Interpreting your archive…
    </p>
  )
}

function DiscoverMomentsSection({ results }: { results: ReturnType<typeof searchArchive> }) {
  return (
    <div className="discover-moments">
      <DiscoverMomentsBlock moments={results.moments} />
    </div>
  )
}

function DiscoverMomentsBlock({
  moments,
}: {
  moments: ReturnType<typeof searchArchive>['moments']
}) {
  return (
    <div className="moments-block">
      <h3>Matching video moments</h3>
      {moments.map((group) => (
        <article key={group.assetId} className="moment-group">
          <h4>{group.fileName}</h4>
          <ul>
            {group.moments.map((m) => (
              <li key={`${m.startSec}-${m.endSec}`}>
                <Link href={`/media/${group.assetId}?t=${m.startSec}&end=${m.endSec}`}>
                  {formatMomentRange(m.startSec, m.endSec)} — {m.label}
                </Link>
              </li>
            ))}
          </ul>
        </article>
      ))}
    </div>
  )
}
