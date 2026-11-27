'use client'

import Link from 'next/link'
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { motion, useReducedMotion } from 'framer-motion'
import { Play, Search } from 'lucide-react'
import { SourceIcon } from '@/components/brand/source-icon'
import type { MediaAsset, MediaSource } from '@/lib/types'
import { SOURCE_LABEL } from '@/lib/types'

const SOURCES: MediaSource[] = ['dropbox', 'google_drive', 'vimeo']

/** All three sources release together, with a short beat so the origin is visible. */
const SOURCE_DELAY: Record<MediaSource, number> = {
  dropbox: 0.08,
  google_drive: 0.08,
  vimeo: 0.08,
}
const TRAVEL = 0.95

type Phase = 'incoming' | 'ready'
type Flight = { fromX: number; fromY: number; toX: number; toY: number }

export function SearchStage({
  assets,
  query,
  summary,
  onQueryChange,
  onSearch,
}: {
  assets: MediaAsset[]
  query: string
  summary: string
  onQueryChange?: (q: string) => void
  onSearch?: (q: string) => void
}) {
  const reduceMotion = useReducedMotion()
  const [draft, setDraft] = useState(query)
  const [phase, setPhase] = useState<Phase>(reduceMotion ? 'ready' : 'incoming')
  const [flights, setFlights] = useState<Record<string, Flight>>({})
  const stageRef = useRef<HTMLDivElement>(null)
  const dockRef = useRef<Partial<Record<MediaSource, HTMLDivElement>>>({})

  const assetsKey = assets.map((a) => a.id).join('|')

  useEffect(() => setDraft(query), [query])

  const clips = useMemo(() => assets.slice(0, 12), [assets])

  const stats = useMemo(
    () => ({
      total: assets.length,
      photos: assets.filter((a) => a.mediaType === 'photo').length,
      videos: assets.filter((a) => a.mediaType === 'video').length,
      sources: new Set(assets.map((a) => a.source)).size,
    }),
    [assets],
  )

  const activeSources = useMemo(
    () => SOURCES.filter((s) => assets.some((a) => a.source === s)),
    [assets],
  )

  useEffect(() => {
    if (reduceMotion || clips.length === 0) {
      setPhase('ready')
      return
    }
    setPhase('incoming')
    const stagger = clips.reduce((max, asset) => {
      const inSource = clips.filter((clip) => clip.source === asset.source).findIndex((clip) => clip.id === asset.id)
      return Math.max(max, SOURCE_DELAY[asset.source] + inSource * 0.05)
    }, 0)
    const done = window.setTimeout(() => setPhase('ready'), (stagger + TRAVEL) * 1000 + 280)
    return () => window.clearTimeout(done)
  }, [assetsKey, reduceMotion, clips])

  useLayoutEffect(() => {
    if (phase !== 'incoming') return
    const stage = stageRef.current
    if (!stage) return
    const stageBox = stage.getBoundingClientRect()
    const next: Record<string, Flight> = {}
    clips.forEach((asset, index) => {
      const dock = dockRef.current[asset.source]
      if (!dock) return
      const box = dock.getBoundingClientRect()
      const sameSource = clips.filter((clip) => clip.source === asset.source)
      const inSource = sameSource.findIndex((clip) => clip.id === asset.id)
      const cols = Math.min(3, clips.length)
      const col = index % cols
      const row = Math.floor(index / cols)
      const thumbW = 92
      const thumbH = 112
      const fromX = box.left + box.width / 2 - stageBox.left - thumbW / 2 + (inSource - (sameSource.length - 1) / 2) * 14
      const fromY = box.bottom - stageBox.top + 10
      const toX = stageBox.width / 2 + (col - (cols - 1) / 2) * 188 - thumbW / 2
      const toY = stageBox.height * 0.46 + row * 150 - thumbH / 2
      next[asset.id] = {
        fromX: Math.min(Math.max(8, fromX), stageBox.width - thumbW - 8),
        fromY: Math.min(Math.max(8, fromY), stageBox.height - thumbH - 8),
        toX: Math.min(Math.max(8, toX), stageBox.width - thumbW - 8),
        toY: Math.min(Math.max(8, toY), stageBox.height - thumbH - 8),
      }
    })
    setFlights(next)
  }, [phase, assetsKey, clips])

  return (
    <section className="discover-cinema discover-arrive" aria-label="Search results">
      <header className="discover-cinema-bar">
        <form
          className="discover-search discover-cinema-search"
          onSubmit={(e) => {
            e.preventDefault()
            const t = draft.trim()
            if (t) onSearch?.(t)
          }}
        >
          <Search size={16} />
          <input
            value={draft}
            onChange={(e) => {
              setDraft(e.target.value)
              onQueryChange?.(e.target.value)
            }}
            placeholder="Refine your search…"
            aria-label="Search query"
          />
          <button type="submit">Search</button>
        </form>
        <div className="discover-cinema-meta">
          <p className="discover-cinema-summary">{summary}</p>
          <ul className="stat-strip discover-cinema-stats">
            <li>
              <strong>{stats.total}</strong> matches
            </li>
            <li>
              <strong>{stats.photos}</strong> photos
            </li>
            <li>
              <strong>{stats.videos}</strong> videos
            </li>
            <li>
              <strong>{stats.sources}</strong> sources
            </li>
          </ul>
        </div>
      </header>

      <div ref={stageRef} className="discover-arrive-stage">
        {activeSources.map((source) => (
          <div
            key={source}
            ref={(node) => {
              if (node) dockRef.current[source] = node
            }}
            className={`discover-arrive-source discover-arrive-source--${source} ${phase === 'incoming' ? 'is-sending' : ''}`}
          >
            <SourceIcon source={source} size={28} title={SOURCE_LABEL[source]} />
            <span>{SOURCE_LABEL[source]}</span>
            <small>{assets.filter((asset) => asset.source === source).length}</small>
          </div>
        ))}

        <p className="discover-arrive-query">
          {phase === 'incoming' ? 'Coming from Dropbox, Google Drive, and Vimeo' : `\u201C${query}\u201D`}
        </p>

        {phase === 'incoming' && Object.keys(flights).length > 0 && (
          <div className="discover-arrive-flight" aria-hidden>
            {clips.map((asset) => {
              const flight = flights[asset.id]
              if (!flight) return null
              const inSource = clips.filter((clip) => clip.source === asset.source).findIndex((clip) => clip.id === asset.id)
              return (
                <motion.div
                  key={asset.id}
                  className="discover-arrive-flyer"
                  initial={{ x: flight.fromX, y: flight.fromY, opacity: 0, scale: 0.72 }}
                  animate={{
                    x: [flight.fromX, flight.fromX, flight.toX],
                    y: [flight.fromY, flight.fromY, flight.toY],
                    opacity: [0, 1, 1],
                    scale: [0.72, 0.84, 1],
                  }}
                  transition={{
                    duration: TRAVEL,
                    delay: SOURCE_DELAY[asset.source] + inSource * 0.05,
                    times: [0, 0.18, 1],
                    ease: [0.16, 0.7, 0.2, 1],
                  }}
                >
                  <img src={asset.thumbnail} alt="" draggable={false} />
                  <em>{SOURCE_LABEL[asset.source]}</em>
                </motion.div>
              )
            })}
          </div>
        )}

        {phase === 'ready' && (
          <ul className="discover-arrive-grid">
            {clips.map((asset) => (
              <li key={asset.id}>
                <Link href={`/media/${asset.id}`} className="discover-arrive-card">
                  <img src={asset.thumbnail} alt="" />
                  {asset.mediaType === 'video' && (
                    <span className="tile-video">
                      <Play size={8} fill="currentColor" />
                    </span>
                  )}
                  <span className="discover-arrive-card__meta">
                    <strong>{asset.fileName}</strong>
                    <small>
                      <SourceIcon source={asset.source} size={12} title={SOURCE_LABEL[asset.source]} />
                      {SOURCE_LABEL[asset.source]}
                    </small>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  )
}
