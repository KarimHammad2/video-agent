'use client'

import Link from 'next/link'
import { useCallback, useEffect, useState } from 'react'
import { ChevronLeft, ChevronRight, Download, ExternalLink, Heart, Maximize2, X } from 'lucide-react'
import { useArchive } from '@/lib/archive-context'
import { formatBytes, formatDate } from '@/lib/format'
import type { MediaAsset } from '@/lib/types'
import { SOURCE_LABEL } from '@/lib/types'

export function PhotoViewer({ asset, siblings }: { asset: MediaAsset; siblings: MediaAsset[] }) {
  const { toggleFavorite, favorites } = useArchive()
  const [scale, setScale] = useState(1)
  const [offset, setOffset] = useState({ x: 0, y: 0 })
  const idx = siblings.findIndex((s) => s.id === asset.id)
  const prev = siblings[idx - 1]
  const next = siblings[idx + 1]

  const navigate = useCallback(
    (direction: -1 | 1) => {
      const target = siblings[idx + direction]
      if (target) window.location.href = `/media/${target.id}`
    },
    [idx, siblings],
  )

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft') navigate(-1)
      if (e.key === 'ArrowRight') navigate(1)
      if (e.key === 'Escape') window.history.back()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [navigate])

  const download = () => {
    const a = document.createElement('a')
    a.href = asset.downloadUrl
    a.download = asset.fileName
    a.click()
  }

  return (
    <div className="photo-viewer">
      <header className="detail-header">
        <div>
          <div className="eyebrow">
            <span className="eyebrow-line" /> PHOTO
          </div>
          <h1>{asset.fileName}</h1>
        </div>
        <div className="detail-actions">
          <button type="button" onClick={() => setScale((s) => Math.min(3, s + 0.25))}>
            <Maximize2 size={15} /> Zoom
          </button>
          <button type="button" onClick={download}>
            <Download size={15} /> Download
          </button>
          <button type="button" onClick={() => toggleFavorite(asset.id)}>
            <Heart size={15} className={favorites.has(asset.id) ? 'filled' : ''} />
          </button>
          <Link href="/media" className="quiet-button">
            <X size={15} />
          </Link>
        </div>
      </header>
      <div className="photo-layout">
        <div className="photo-stage">
          <button type="button" className="nav-arrow left" disabled={!prev} onClick={() => navigate(-1)} aria-label="Previous">
            <ChevronLeft />
          </button>
          <SelectionPanImage asset={asset} scale={scale} offset={offset} setOffset={setOffset} />
          <button type="button" className="nav-arrow right" disabled={!next} onClick={() => navigate(1)} aria-label="Next">
            <ChevronRight />
          </button>
          <PhotoFilmstrip siblings={siblings} activeId={asset.id} />
        </div>
        <aside className="intel-panel photo-intel">
          <p className="intel-lead">{asset.aiDescription}</p>
          <ul className="meta-list">
            <li>
              <span>Source</span>
              <strong>{SOURCE_LABEL[asset.source]}</strong>
            </li>
            <li>
              <span>Location</span>
              <strong>{asset.location}</strong>
            </li>
            <li>
              <span>Captured</span>
              <strong>{formatDate(asset.captureDate)}</strong>
            </li>
            <li>
              <span>Dimensions</span>
              <strong>
                {asset.width} × {asset.height}
              </strong>
            </li>
            <li>
              <span>Size</span>
              <strong>{formatBytes(asset.fileSizeMb)}</strong>
            </li>
            <li>
              <span>Folder</span>
              <strong>{asset.folderPath}</strong>
            </li>
          </ul>
          <h3>Similar media</h3>
          <div className="similar-grid">
            {siblings
              .filter((s) => asset.similarIds.includes(s.id))
              .slice(0, 6)
              .map((s) => (
                <Link key={s.id} href={`/media/${s.id}`}>
                  <img src={s.thumbnail} alt={s.fileName} />
                </Link>
              ))}
          </div>
          <button type="button" className="quiet-button">
            <ExternalLink size={14} /> Open original
          </button>
        </aside>
      </div>
    </div>
  )
}

function SelectionPanImage({
  asset,
  scale,
  offset,
  setOffset,
}: {
  asset: MediaAsset
  scale: number
  offset: { x: number; y: number }
  setOffset: (o: { x: number; y: number }) => void
}) {
  return (
    <PhotoDragImage
      src={asset.previewUrl}
      alt={asset.fileName}
      scale={scale}
      offset={offset}
      onPan={(dx, dy) => setOffset({ x: offset.x + dx, y: offset.y + dy })}
    />
  )
}

function PhotoDragImage({
  src,
  alt,
  scale,
  offset,
  onPan,
}: {
  src: string
  alt: string
  scale: number
  offset: { x: number; y: number }
  onPan: (dx: number, dy: number) => void
}) {
  let last: { x: number; y: number } | null = null
  return (
    <img
      className="photo-hero"
      src={src}
      alt={alt}
      draggable={false}
      style={{ transform: `translate(${offset.x}px, ${offset.y}px) scale(${scale})` }}
      onPointerDown={(e) => {
        last = { x: e.clientX, y: e.clientY }
        ;(e.target as HTMLElement).setPointerCapture(e.pointerId)
      }}
      onPointerMove={(e) => {
        if (!last) return
        onPan(e.clientX - last.x, e.clientY - last.y)
        last = { x: e.clientX, y: e.clientY }
      }}
      onPointerUp={() => {
        last = null
      }}
    />
  )
}

function PhotoFilmstrip({ siblings, activeId }: { siblings: MediaAsset[]; activeId: string }) {
  return (
    <div className="photo-filmstrip">
      {siblings.slice(Math.max(0, siblings.findIndex((s) => s.id === activeId) - 4), siblings.findIndex((s) => s.id === activeId) + 5).map((s) => (
        <Link key={s.id} href={`/media/${s.id}`} className={s.id === activeId ? 'active' : ''}>
          <img src={s.thumbnail} alt="" />
        </Link>
      ))}
    </div>
  )
}