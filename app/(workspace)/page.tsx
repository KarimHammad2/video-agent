'use client'

import Link from 'next/link'
import { ArrowRight, FolderOpen, Layers2 } from 'lucide-react'
import { MediaCanvas } from '@/components/canvas/media-canvas'
import { useArchive } from '@/lib/archive-context'
import { DUPLICATE_GROUPS, STATS, imageUrl } from '@/lib/mock-data'
import { formatDate } from '@/lib/format'

export default function OverviewPage() {
  const { assets, collections } = useArchive()
  const recent = [...assets].sort((a, b) => +new Date(b.uploadDate) - +new Date(a.uploadDate)).slice(0, 8)
  const attention = assets.filter((a) => !a.indexed).slice(0, 4)

  return (
    <div className="overview-page">
      <header className="overview-hero">
        <OverviewHeroCopy />
        <ul className="stat-strip">
          <li>
            <strong>{STATS.total.toLocaleString()}</strong> total assets
          </li>
          <li>
            <strong>{STATS.photos.toLocaleString()}</strong> photos
          </li>
          <li>
            <strong>{STATS.videos.toLocaleString()}</strong> videos
          </li>
          <li>
            <strong>{STATS.collections}</strong> smart collections
          </li>
          <li>
            <strong>{STATS.sources}</strong> connected sources
          </li>
          <li>
            <strong>{STATS.indexedPercent}%</strong> indexed
          </li>
        </ul>
      </header>

      <section className="overview-grid">
        <div className="panel span-2">
          <OverviewSectionHeader title="Recently discovered" href="/discover" />
          <div className="thumb-row">
            {recent.slice(0, 6).map((a) => (
              <Link key={a.id} href={`/media/${a.id}`} className="thumb-chip">
                <img src={a.thumbnail} alt="" />
              </Link>
            ))}
          </div>
        </div>
        <div className="panel">
          <OverviewSectionHeader title="Continue exploring" href="/discover" />
          <p className="muted-copy">Modern apartments overlooking the mountains</p>
          <Link href="/discover?q=Modern+apartments" className="text-link">
            Resume search <ArrowRight size={14} />
          </Link>
        </div>
        <div className="panel">
          <OverviewSectionHeader title="Recently created collections" href="/collections" />
          <ul className="collection-mini-list">
            {collections.slice(0, 4).map((c) => (
              <li key={c.id}>
                <FolderOpen size={14} />
                <span>{c.name}</span>
                <small>{formatDate(c.updatedAt)}</small>
              </li>
            ))}
          </ul>
        </div>
        <div className="panel span-2">
          <OverviewSectionHeader title="Recently added files" href="/recent" />
          <div className="file-list">
            {recent.map((a) => (
              <Link key={a.id} href={`/media/${a.id}`} className="file-row">
                <img src={a.thumbnail} alt="" />
                <div>
                  <strong>{a.fileName}</strong>
                  <small>{formatDate(a.uploadDate)}</small>
                </div>
              </Link>
            ))}
          </div>
        </div>
        <div className="panel">
          <OverviewSectionHeader title="Storage sources" href="/sources" />
          <ul className="source-summary">
            <li>Google Drive · 12,408</li>
            <li>Dropbox · 8,216</li>
            <li>Vimeo · 4,238</li>
          </ul>
        </div>
        <div className="panel">
          <OverviewSectionHeader title="Requires attention" href="/media" />
          <ul className="attention-list">
            {attention.map((a) => (
              <li key={a.id}>
                <span>{a.fileName}</span>
                <small>Indexing pending</small>
              </li>
            ))}
          </ul>
        </div>
        <div className="panel">
          <OverviewSectionHeader title="Duplicate candidates" href="/duplicates" />
          <p>
            <strong>{DUPLICATE_GROUPS.length}</strong> groups ready for review
          </p>
        </div>
      </section>

      <section className="canvas-preview panel span-full">
        <div className="canvas-preview-head">
          <div>
            <div className="eyebrow">
              <span className="eyebrow-line" /> SIGNATURE EXPERIENCE
            </div>
            <h2>
              Media <em>Canvas</em> preview
            </h2>
          </div>
          <Link href="/canvas" className="organize-button" style={{ textDecoration: 'none' }}>
            <Layers2 size={15} /> Open full canvas
          </Link>
        </div>
        <MediaCanvas compact />
      </section>
    </div>
  )
}

function OverviewHeroCopy() {
  return (
    <div>
      <OverviewEyebrow />
      <h1>
        Your media archive, <span className="hero-accent">in growth mode</span>.
      </h1>
      <p className="hero-sub">Every photo and video for Child Care Business Growth — organized in one place.</p>
    </div>
  )
}

function OverviewEyebrow() {
  return (
    <div className="eyebrow">
      <span className="eyebrow-line" /> OVERVIEW
    </div>
  )
}

function OverviewSectionHeader({ title, href }: { title: string; href: string }) {
  return (
    <div className="panel-head">
      <h3>{title}</h3>
      <Link href={href}>View all</Link>
    </div>
  )
}