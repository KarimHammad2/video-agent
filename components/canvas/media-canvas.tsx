'use client'

import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import Link from 'next/link'
import {
  ArrowDownUp,
  Check,
  ChevronDown,
  CircleHelp,
  Grid2X2,
  Layers2,
  Maximize2,
  Move,
  MoreHorizontal,
  Pause,
  Play,
  RotateCcw,
  Search,
  SlidersHorizontal,
  Sparkles,
  X,
  ZoomIn,
  ZoomOut,
} from 'lucide-react'
import { CATEGORIES, imageUrl, MOCK_ASSETS } from '@/lib/mock-data'

type Group = { id: string; name: string; tint: string }
type Tile = {
  id: number
  assetId: string
  src: string
  group: number
  rotation: number
  x: number
  y: number
  w: number
  h: number
  delay: number
  label: string
  video: boolean
}

const groups: Group[] = CATEGORIES.slice(0, 6).map((name, i) => ({
  id: name.toLowerCase().replace(/\s+/g, '-'),
  name,
  tint: ['#1eb8b5', '#f5b633', '#d92d7d', '#1eb8b5', '#f5b633', '#d92d7d'][i],
}))

const groupCenters = [
  [0.17, 0.22],
  [0.5, 0.18],
  [0.83, 0.22],
  [0.17, 0.78],
  [0.5, 0.81],
  [0.83, 0.77],
]

const regroupedIndex = (tile: Tile, mode: string) =>
  mode === 'AI categories'
    ? tile.group
    : mode === 'Original folders'
      ? (tile.id * 7 + 2) % 6
      : mode === 'Storage source'
        ? tile.id % 3
        : mode === 'Date'
          ? Math.floor(tile.id / 7) % 6
          : mode === 'Project'
            ? (tile.id * 3 + 1) % 6
            : mode === 'Location'
              ? (tile.id * 5 + 4) % 6
              : mode === 'Media type'
                ? tile.video
                  ? 5
                  : tile.id % 5
                : (tile.id * 11 + 3) % 6

function makeTiles(): Tile[] {
  let seed = 8675309
  const rand = () => {
    seed = (seed * 1664525 + 1013904223) % 4294967296
    return seed / 4294967296
  }
  const pool = MOCK_ASSETS.slice(0, 228)
  return pool.map((asset, i) => {
    const angle = rand() * Math.PI * 2
    const radius = Math.sqrt(rand())
    const g = i % groups.length
    const unsplash = asset.unsplashId ?? 'photo-1600210492486-724fe5c67fb0'
    return {
      id: i,
      assetId: asset.id,
      src: unsplash,
      group: g,
      rotation: (rand() - 0.5) * 22,
      x: 0.5 + Math.cos(angle) * radius * 0.245,
      y: 0.5 + Math.sin(angle) * radius * 0.3,
      w: 54 + rand() * 34,
      h: 66 + rand() * 38,
      delay: (i / 228) * 2050 + rand() * 140,
      label: asset.fileName,
      video: asset.mediaType === 'video',
    }
  })
}

export function MediaCanvas({ compact }: { compact?: boolean }) {
  const tiles = useMemo(makeTiles, [])
  const [organized, setOrganized] = useState(false)
  const [arrived, setArrived] = useState<number[]>([])
  const [organizing, setOrganizing] = useState(false)
  const [groupBy, setGroupBy] = useState('AI categories')
  const [groupMenu, setGroupMenu] = useState(false)
  const [query, setQuery] = useState('')
  const [zoom, setZoom] = useState(1)
  const [pan, setPan] = useState({ x: 0, y: 0 })
  const [paused, setPaused] = useState(false)
  const [motionPaused, setMotionPaused] = useState(false)
  const [selected, setSelected] = useState<Group | null>(null)
  const [canvasMode, setCanvasMode] = useState<'pile' | 'collections'>('pile')
  const [canvasSize, setCanvasSize] = useState({ width: 1200, height: compact ? 420 : 760 })
  const stageRef = useRef<HTMLDivElement>(null)
  const dragRef = useRef<{ x: number; y: number; panX: number; panY: number } | null>(null)
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const [searchFocused, setSearchFocused] = useState(false)

  useEffect(() => {
    const node = stageRef.current
    if (!node) return
    const observer = new ResizeObserver(([entry]) =>
      setCanvasSize({ width: entry.contentRect.width, height: compact ? Math.max(380, entry.contentRect.height) : entry.contentRect.height }),
    )
    observer.observe(node)
    return () => observer.disconnect()
  }, [compact])

  useEffect(() => {
    if (!organizing || paused) return
    const timers: ReturnType<typeof setTimeout>[] = []
    tiles.forEach((tile) =>
      timers.push(
        setTimeout(
          () => setArrived((prev) => (prev.includes(tile.id) ? prev : [...prev, tile.id])),
          tile.delay + 3980,
        ),
      ),
    )
    timerRef.current = setTimeout(() => setOrganizing(false), 6800)
    return () => {
      timers.forEach(clearTimeout)
      if (timerRef.current) clearTimeout(timerRef.current)
    }
  }, [organizing, paused, tiles])

  const beginOrganize = useCallback(
    (target = groupBy) => {
      setGroupBy(target)
      setArrived([])
      setOrganized(true)
      setOrganizing(true)
      setCanvasMode('collections')
    },
    [groupBy],
  )
  const resetCanvas = () => {
    setOrganizing(false)
    setOrganized(false)
    setArrived([])
    setCanvasMode('pile')
    setZoom(1)
    setPan({ x: 0, y: 0 })
    setSelected(null)
  }
  const setZoomBy = (delta: number) => setZoom((z) => Math.min(1.7, Math.max(0.55, +(z + delta).toFixed(2))))
  const onWheel = (event: React.WheelEvent) => {
    if (event.ctrlKey || event.metaKey) {
      event.preventDefault()
      setZoomBy(event.deltaY > 0 ? -0.08 : 0.08)
    }
  }
  const onPointerDown = (event: React.PointerEvent) => {
    if ((event.target as HTMLElement).closest('button, input, a, .media-tile, .collection-zone')) return
    dragRef.current = { x: event.clientX, y: event.clientY, panX: pan.x, panY: pan.y }
    ;(event.currentTarget as HTMLElement).setPointerCapture(event.pointerId)
  }
  const onPointerMove = (event: React.PointerEvent) => {
    if (!dragRef.current) return
    setPan({
      x: dragRef.current.panX + event.clientX - dragRef.current.x,
      y: dragRef.current.panY + event.clientY - dragRef.current.y,
    })
  }
  const onPointerUp = () => {
    dragRef.current = null
  }
  const goFullscreen = () => {
    if (!document.fullscreenElement) stageRef.current?.requestFullscreen?.()
    else document.exitFullscreen?.()
  }
  const matches = (tile: Tile) =>
    !query ||
    `${tile.label} ${groups[regroupedIndex(tile, groupBy)].name} ${tile.video ? 'video' : 'photo'}`.toLowerCase().includes(query.toLowerCase())
  const groupCounts = groups.map((_, gi) => tiles.filter((t) => regroupedIndex(t, groupBy) === gi).length)
  const groupArrivalCounts = groups.map((_, gi) =>
    tiles.filter((t) => regroupedIndex(t, groupBy) === gi && (arrived.includes(t.id) || !organizing)).length,
  )

  return (
    <div className={compact ? 'canvas-embed' : 'canvas-page'}>
      {!compact && (
        <div className="canvas-heading">
          <div>
            <div className="eyebrow">
              <span className="eyebrow-line" /> THE LIVING ARCHIVE <span className="eyebrow-count">24,862 assets</span>
            </div>
            <h1>
              Media <em>Canvas</em>
            </h1>
            <p>A little order for the things worth keeping.</p>
          </div>
          <div className="heading-right">
            <span className="sync-status">
              <i /> Just now
            </span>
            <button type="button" className="quiet-button">
              <MoreHorizontal size={18} />
            </button>
          </div>
        </div>
      )}
      <div className="toolbar">
        <div className="toolbar-left">
          <button
            type="button"
            className={`organize-button ${organizing ? 'is-running' : ''}`}
            onClick={() => (organizing ? setPaused(!paused) : beginOrganize())}
          >
            <Sparkles size={15} />
            {organizing ? (
              <>
                {paused ? 'Resume sorting' : 'Organizing'}
                <span className="button-progress" />
              </>
            ) : (
              'Organize'
            )}
            {organizing && <span className="processing-label">{paused ? 'PAUSED' : 'SORTING'}</span>}
          </button>
          <div className="toolbar-divider" />
          <div className="group-wrap">
            <button type="button" className="tool-button" onClick={() => setGroupMenu(!groupMenu)}>
              <ArrowDownUp size={14} />
              <span>Group by</span>
              <strong>{groupBy}</strong>
              <ChevronDown size={13} />
            </button>
            {groupMenu && (
              <div className="group-menu">
                {['AI categories', 'Original folders', 'Storage source', 'Date', 'Project', 'Location', 'Media type', 'Visual similarity'].map((item) => (
                  <button
                    key={item}
                    type="button"
                    onClick={() => {
                      setGroupMenu(false)
                      beginOrganize(item)
                    }}
                  >
                    {item}
                    {groupBy === item && <Check size={14} />}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
        <div className="toolbar-right">
          <label className={`canvas-search ${searchFocused || query ? 'search-open' : ''}`}>
            <Search size={14} />
            <input
              id="canvas-search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onFocus={() => setSearchFocused(true)}
              onBlur={() => setSearchFocused(false)}
              placeholder="Search canvas"
              aria-label="Search canvas"
            />
            {query && (
              <button type="button" onClick={() => setQuery('')} aria-label="Clear search">
                <X size={13} />
              </button>
            )}
          </label>
          <div className="toolbar-divider" />
          <button type="button" className="tool-icon" aria-label="Zoom out" onClick={() => setZoomBy(-0.1)}>
            <ZoomOut size={15} />
          </button>
          <span className="zoom-label">{Math.round(zoom * 100)}%</span>
          <button type="button" className="tool-icon" aria-label="Zoom in" onClick={() => setZoomBy(0.1)}>
            <ZoomIn size={15} />
          </button>
          <div className="toolbar-divider" />
          <button type="button" className="tool-icon" aria-label="Reset view" onClick={resetCanvas}>
            <RotateCcw size={15} />
          </button>
          {!compact && (
            <button type="button" className="tool-icon" aria-label="Fullscreen" onClick={goFullscreen}>
              <Maximize2 size={15} />
            </button>
          )}
          <button
            type="button"
            className="tool-button"
            aria-label={motionPaused ? 'Resume animation' : 'Pause animation'}
            onClick={() => setMotionPaused(!motionPaused)}
          >
            {motionPaused ? <Play size={14} /> : <Pause size={14} />}
            <span>{motionPaused ? 'Resume' : 'Pause'}</span>
          </button>
        </div>
      </div>
      <div
        ref={stageRef}
        className={`canvas-stage ${organized ? 'stage-organized' : ''} ${paused ? 'stage-paused' : ''} ${motionPaused ? 'stage-motion-off' : ''} ${compact ? 'canvas-stage--compact' : ''}`}
        onWheel={onWheel}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
      >
        <div className="stage-paper" style={{ transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom})` }}>
          <div className="stage-grain" />
          {organized &&
            groups.map((group, gi) => {
              const [cx, cy] = groupCenters[gi]
              const arrivedCount = organizing ? groupArrivalCounts[gi] : groupCounts[gi]
              return (
                <button
                  key={group.id}
                  type="button"
                  className={`collection-zone zone-${gi}`}
                  style={{ left: `${cx * 100}%`, top: `${cy * 100}%`, '--group-tint': group.tint } as React.CSSProperties}
                  onClick={() => setSelected(group)}
                >
                  <div className="zone-top">
                    <span className="zone-name">{group.name}</span>
                    <span className="zone-count">{String(arrivedCount).padStart(2, '0')}</span>
                  </div>
                  <div className="zone-rule" />
                  <div className="zone-sub">{gi % 2 === 0 ? 'CURATED COLLECTION' : 'VISUAL CLUSTER'}</div>
                  <div className="zone-progress">
                    <i style={{ width: `${(arrivedCount / groupCounts[gi]) * 100}%` }} />
                  </div>
                </button>
              )
            })}
          {tiles.map((tile) => {
            const assignedGroup = regroupedIndex(tile, groupBy)
            const [cx, cy] = groupCenters[assignedGroup]
            const sameGroup = tiles.filter((t) => regroupedIndex(t, groupBy) === assignedGroup)
            const idx = sameGroup.findIndex((t) => t.id === tile.id)
            const cols = 7
            const spacing = canvasSize.width < 900 ? 28 : 36
            const tx = cx * canvasSize.width + ((idx % cols) - 3) * spacing - (canvasSize.width < 900 ? 0 : 100)
            const ty = cy * canvasSize.height + (Math.floor(idx / cols) - 2) * spacing - 12
            const startX = tile.x * canvasSize.width
            const startY = tile.y * canvasSize.height
            const endX = tx
            const endY = ty
            const travel = organized ? `${4.15 + (tile.id % 11) * 0.055}s` : '.85s'
            const targetScale = organized ? (canvasSize.width < 900 ? 0.56 : 0.62) : 1
            const x = organized ? endX : startX
            const y = organized ? endY : startY
            const curvedLift = organized ? (tile.id % 2 ? -44 : 44) : 0
            const midX = (startX + endX) / 2 + curvedLift
            const midY = (startY + endY) / 2 - curvedLift * 0.7
            const dimmed = !matches(tile)
            return (
              <Link
                key={tile.id}
                href={`/media/${tile.assetId}`}
                className={`media-tile ${organized ? 'tile-sorting' : ''} ${dimmed ? 'tile-dimmed' : ''}`}
                aria-label={`${tile.label}, ${groups[assignedGroup].name}`}
                onClick={(e) => {
                  if (organizing) e.preventDefault()
                }}
                style={
                  {
                    '--start-x': `${startX}px`,
                    '--start-y': `${startY}px`,
                    '--end-x': `${endX}px`,
                    '--end-y': `${endY}px`,
                    '--mid-x': `${midX}px`,
                    '--mid-y': `${midY}px`,
                    '--travel': travel,
                    '--delay': organized ? `${tile.delay}ms` : `${(tile.id % 14) * -130}ms`,
                    '--rot': `${tile.rotation}deg`,
                    '--end-rot': `${(tile.id % 2 ? 1 : -1) * (2 + (tile.id % 6))}deg`,
                    '--scale': targetScale,
                    '--tile-w': `${organized ? 56 : tile.w}px`,
                    '--tile-h': `${organized ? 68 : tile.h}px`,
                    '--tile-z': tile.id,
                  } as React.CSSProperties
                }
              >
                <img src={imageUrl(tile.src, 180)} alt="" loading={tile.id < 36 ? 'eager' : 'lazy'} draggable={false} />
                {tile.video && (
                  <span className="tile-video">
                    <Play size={8} fill="currentColor" />
                  </span>
                )}
              </Link>
            )
          })}
          {!organized && (
            <div className="pile-caption">
              <span className="caption-rule" />
              <span>THE UNSORTED PILE</span>
              <span className="caption-number">228</span>
            </div>
          )}
          {organized && !organizing && (
            <div className="arranged-caption">
              <span className="caption-rule" /> SIX COLLECTIONS, ONE LIVING ARCHIVE
            </div>
          )}
        </div>
        {organizing && (
          <div className="organizing-note">
            <span className="orbit-dot" />
            <span>{arrived.length ? 'Finding a place for every frame' : 'Reading the shapes in your archive'}</span>
            <small>{Math.min(100, Math.round((arrived.length / tiles.length) * 100))}%</small>
          </div>
        )}
        <div className="stage-hint">
          <Move size={12} /> DRAG TO PAN <span>·</span> ⌘ SCROLL TO ZOOM
        </div>
        {organized && (
          <div className="stage-legend">
            <i /> {organizing ? 'SORTING IN PROGRESS' : 'COLLECTIONS'} <span>·</span> {tiles.length.toLocaleString()} ASSETS
          </div>
        )}
        <div className="stage-mode">
          <button
            type="button"
            className={canvasMode === 'pile' ? 'selected' : ''}
            onClick={() => {
              if (organized) resetCanvas()
              setCanvasMode('pile')
            }}
            aria-label="Pile view"
          >
            <Layers2 size={14} />
          </button>
          <button
            type="button"
            className={canvasMode === 'collections' ? 'selected' : ''}
            onClick={() => {
              if (!organized) beginOrganize()
              setCanvasMode('collections')
            }}
            aria-label="Collection view"
          >
            <Grid2X2 size={14} />
          </button>
        </div>
      </div>
      {!compact && (
        <footer className="canvas-footer">
          <div className="footer-left">
            <span>
              <b>228</b> visible assets
            </span>
            <i /> <span>Across <b>3</b> sources</span>
            <i />
            <span>
              Last indexed <b>2 min ago</b>
            </span>
          </div>
          <div className="footer-right">
            <span className="foot-dot" /> All changes are virtual{' '}
            <button type="button" aria-label="Learn about virtual collections">
              <CircleHelp size={13} />
            </button>
            <span className="footer-divider" />
            <button type="button" className="footer-view">
              <SlidersHorizontal size={14} /> View options
            </button>
          </div>
        </footer>
      )}
      {selected && (
        <div className="collection-overlay" role="dialog" aria-modal="true" aria-label={selected.name} onClick={() => setSelected(null)}>
          <div className="collection-drawer" onClick={(e) => e.stopPropagation()}>
            <div className="drawer-header">
              <div>
                <div className="eyebrow">
                  <span className="eyebrow-line" /> COLLECTION
                </div>
                <h2>{selected.name}</h2>
                <p>A considered collection from across your archive.</p>
              </div>
              <button type="button" className="icon-button" onClick={() => setSelected(null)} aria-label="Close collection">
                <X size={18} />
              </button>
            </div>
            <div className="drawer-meta">
              <span>{groupCounts[groups.findIndex((g) => g.id === selected.id)]} assets</span>
              <span>·</span>
              <span>Updated just now</span>
              <button type="button">
                <MoreHorizontal size={16} />
              </button>
            </div>
            <div className="drawer-grid">
              {tiles
                .filter((t) => regroupedIndex(t, groupBy) === groups.findIndex((g) => g.id === selected.id))
                .slice(0, 42)
                .map((tile) => (
                  <Link key={tile.id} href={`/media/${tile.assetId}`} className="drawer-image">
                    <img src={imageUrl(tile.src, 320)} alt={tile.label} loading="lazy" />
                    {tile.video && (
                      <span className="tile-video">
                        <Play size={8} fill="currentColor" />
                      </span>
                    )}
                  </Link>
                ))}
            </div>
          </div>
        </div>
      )}
      {organizing && (
        <div className="toast-corner" aria-live="polite">
          <span>
            <span className="toast-pulse" /> {arrived.length ? 'Collections taking shape' : 'Reading your archive'}
          </span>
        </div>
      )}
    </div>
  )
}