'use client'

import Link from 'next/link'
import { useMemo, useState } from 'react'
import {
  CheckSquare,
  Copy,
  Download,
  ExternalLink,
  Grid2X2,
  Heart,
  LayoutGrid,
  List,
  MoreHorizontal,
  Play,
  Square,
} from 'lucide-react'
import { useArchive } from '@/lib/archive-context'
import { formatBytes, formatDate, formatDuration } from '@/lib/format'
import type { MediaAsset, MediaSource } from '@/lib/types'
import { SOURCE_LABEL } from '@/lib/types'

type Layout = 'masonry' | 'grid' | 'list' | 'timeline'

export function MediaLibrary({
  initialItems,
  title,
  subtitle,
}: {
  initialItems?: MediaAsset[]
  title: string
  subtitle?: string
}) {
  const { assets, favorites, toggleFavorite, addToCollection, collections } = useArchive()
  const items = initialItems ?? assets
  const [layout, setLayout] = useState<Layout>('grid')
  const [selected, setSelected] = useState<Set<string>>(new Set())
  const [source, setSource] = useState<MediaSource | 'all'>('all')
  const [type, setType] = useState<'all' | 'photo' | 'video'>('all')
  const [sort, setSort] = useState<'recent' | 'name' | 'size'>('recent')
  const [thumb, setThumb] = useState<'s' | 'm' | 'l'>('m')

  const filtered = useMemo(() => {
    let list = [...items]
    if (source !== 'all') list = list.filter((a) => a.source === source)
    if (type !== 'all') list = list.filter((a) => a.mediaType === type)
    if (sort === 'name') list.sort((a, b) => a.fileName.localeCompare(b.fileName))
    else if (sort === 'size') list.sort((a, b) => b.fileSizeMb - a.fileSizeMb)
    else list.sort((a, b) => +new Date(b.uploadDate) - +new Date(a.uploadDate))
    return list
  }, [items, source, type, sort])

  const toggleSelect = (id: string) => {
    setSelected((prev) => {
      const next = new Set(prev)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
  }

  const selectAll = () => setSelected(new Set(filtered.map((a) => a.id)))
  const clearSelection = () => setSelected(new Set())

  const downloadAsset = (asset: MediaAsset) => {
    const a = document.createElement('a')
    a.href = asset.downloadUrl
    a.download = asset.fileName
    a.target = '_blank'
    a.rel = 'noopener'
    a.click()
  }

  return (
    <div className="library-page">
      <header className="page-header">
        <div>
          <div className="eyebrow">
            <span className="eyebrow-line" /> LIBRARY
          </div>
          <h1>{title}</h1>
          {subtitle && <p>{subtitle}</p>}
        </div>
        <div className="library-controls">
          <select value={source} onChange={(e) => setSource(e.target.value as MediaSource | 'all')} aria-label="Source filter">
            <option value="all">All sources</option>
            <option value="google_drive">Google Drive</option>
            <option value="dropbox">Dropbox</option>
            <option value="vimeo">Vimeo</option>
          </select>
          <select value={type} onChange={(e) => setType(e.target.value as typeof type)} aria-label="Media type">
            <option value="all">Photos & videos</option>
            <option value="photo">Photos</option>
            <option value="video">Videos</option>
          </select>
          <select value={sort} onChange={(e) => setSort(e.target.value as typeof sort)} aria-label="Sort">
            <option value="recent">Recently added</option>
            <option value="name">File name</option>
            <option value="size">File size</option>
          </select>
          <MediaLayoutButtons layout={layout} setLayout={setLayout} thumb={thumb} setThumb={setThumb} />
        </div>
      </header>

      {selected.size > 0 && (
        <div className="bulk-bar">
          <span>{selected.size} selected</span>
          <button type="button" onClick={() => collections[0] && [...selected].forEach((id) => addToCollection(collections[0].id, id))}>
            Add to collection
          </button>
          <button type="button" onClick={clearSelection}>
            Clear
          </button>
        </div>
      )}

      <div className="library-meta-row">
        <button type="button" className="quiet-button" onClick={selectAll}>
          <CheckSquare size={14} /> Select all
        </button>
        <span>{filtered.length.toLocaleString()} assets</span>
      </div>

      <div className={`library-${layout} thumb-${thumb}`}>
        {filtered.map((asset) => (
          <MediaCard
            key={asset.id}
            asset={asset}
            layout={layout}
            selected={selected.has(asset.id)}
            onToggleSelect={() => toggleSelect(asset.id)}
            onFavorite={() => toggleFavorite(asset.id)}
            isFavorite={favorites.has(asset.id)}
            onDownload={() => downloadAsset(asset)}
          />
        ))}
      </div>
    </div>
  )
}

function MediaLayoutButtons({
  layout,
  setLayout,
  thumb,
  setThumb,
}: {
  layout: Layout
  setLayout: (l: Layout) => void
  thumb: 's' | 'm' | 'l'
  setThumb: (t: 's' | 'm' | 'l') => void
}) {
  return (
    <div className="layout-switcher">
      <button type="button" className={layout === 'grid' ? 'selected' : ''} onClick={() => setLayout('grid')} aria-label="Grid">
        <Grid2X2 size={14} />
      </button>
      <button type="button" className={layout === 'masonry' ? 'selected' : ''} onClick={() => setLayout('masonry')} aria-label="Masonry">
        <LayoutGrid size={14} />
      </button>
      <button type="button" className={layout === 'list' ? 'selected' : ''} onClick={() => setLayout('list')} aria-label="List">
        <List size={14} />
      </button>
      <button type="button" className={layout === 'timeline' ? 'selected' : ''} onClick={() => setLayout('timeline')} aria-label="Timeline">
        <MoreHorizontal size={14} />
      </button>
      <select value={thumb} onChange={(e) => setThumb(e.target.value as typeof thumb)} aria-label="Thumbnail size">
        <option value="s">Small</option>
        <option value="m">Medium</option>
        <option value="l">Large</option>
      </select>
    </div>
  )
}

function MediaCard({
  asset,
  layout,
  selected,
  onToggleSelect,
  onFavorite,
  isFavorite,
  onDownload,
}: {
  asset: MediaAsset
  layout: Layout
  selected: boolean
  onToggleSelect: () => void
  onFavorite: () => void
  isFavorite: boolean
  onDownload: () => void
}) {
  return (
    <article className={`media-card layout-${layout} ${selected ? 'is-selected' : ''}`}>
      <div className="media-card-visual">
        <Link href={`/media/${asset.id}`} className="media-thumb-link">
          <img src={asset.thumbnail} alt={asset.fileName} loading="lazy" />
          {asset.mediaType === 'video' && asset.durationSec && (
            <span className="duration-badge">{formatDuration(asset.durationSec)}</span>
          )}
        </Link>
        <button type="button" className="select-chip" onClick={onToggleSelect} aria-label="Select">
          {selected ? <CheckSquare size={14} /> : <Square size={14} />}
        </button>
        <div className="media-hover-actions">
          <Link href={`/media/${asset.id}`}>Preview</Link>
          <button type="button" onClick={onDownload}>
            <Download size={13} /> Download
          </button>
          <button type="button" onClick={onFavorite}>
            <Heart size={13} className={isFavorite ? 'filled' : ''} />
          </button>
          <button type="button" onClick={() => navigator.clipboard.writeText(`${window.location.origin}/media/${asset.id}`)}>
            <Copy size={13} />
          </button>
          <button type="button">
            <ExternalLink size={13} />
          </button>
        </div>
        {asset.mediaType === 'video' && (
          <span className="tile-video card-play">
            <Play size={10} fill="currentColor" />
          </span>
        )}
      </div>
      <div className="media-card-meta">
        <Link href={`/media/${asset.id}`} className="media-name">
          {asset.fileName}
        </Link>
        <small>
          {SOURCE_LABEL[asset.source]} · {formatBytes(asset.fileSizeMb)} · {formatDate(asset.uploadDate)}
        </small>
        {layout === 'list' || layout === 'timeline' ? <p>{asset.aiDescription}</p> : null}
      </div>
    </article>
  )
}