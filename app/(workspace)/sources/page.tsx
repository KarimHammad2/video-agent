'use client'

import { useEffect, useState } from 'react'
import { RefreshCw } from 'lucide-react'
import { SourceIcon } from '@/components/brand/source-icon'
import { formatDate } from '@/lib/format'
import type { MediaSource } from '@/lib/types'

const SOURCE_KEY: Record<string, MediaSource> = {
  drive: 'google_drive',
  dropbox: 'dropbox',
  vimeo: 'vimeo',
}

const SOURCES = [
  { id: 'drive', name: 'Google Drive', account: 'studio@maison.example', photos: 12408, videos: 3210, folders: 182, lastSync: '2026-11-27T10:12:00Z', usedGb: 842, connected: true },
  { id: 'dropbox', name: 'Dropbox', account: 'Maison Studio', photos: 6102, videos: 2114, folders: 96, lastSync: '2026-11-27T09:48:00Z', usedGb: 512, connected: true },
  { id: 'vimeo', name: 'Vimeo', account: 'Maison Films', photos: 0, videos: 1109, folders: 44, lastSync: '2026-11-27T08:30:00Z', usedGb: 218, connected: true },
]

const STAGES = [
  'Discovering files',
  'Retrieving metadata',
  'Generating thumbnails',
  'Analyzing photos',
  'Processing video scenes',
  'Generating transcripts',
  'Updating search index',
]

export default function SourcesPage() {
  const [syncing, setSyncing] = useState<string | null>(null)
  const [stage, setStage] = useState(0)
  const [folderOpen, setFolderOpen] = useState<string | null>(null)

  useEffect(() => {
    if (!syncing) return
    setStage(0)
    const timers = STAGES.map((_, i) => setTimeout(() => setStage(i + 1), (i + 1) * 700))
    const done = setTimeout(() => setSyncing(null), STAGES.length * 700 + 400)
    return () => {
      timers.forEach(clearTimeout)
      clearTimeout(done)
    }
  }, [syncing])

  return (
    <div className="sources-page">
      <header className="page-header">
        <div>
          <div className="eyebrow">
            <span className="eyebrow-line" /> CONNECTED SOURCES
          </div>
          <h1>Integrations</h1>
          <p>Connect, sync and index media without OAuth in this prototype.</p>
        </div>
      </header>
      <div className="sources-grid">
        {SOURCES.map((s) => (
          <article key={s.id} className="source-card">
            <header className="source-card-head">
              <div className="source-card-title">
                <SourceIcon source={SOURCE_KEY[s.id]} size={22} title={s.name} />
                <h2>{s.name}</h2>
              </div>
              <span className="status-pill">{s.connected ? 'Connected' : 'Disconnected'}</span>
            </header>
            <p>{s.account}</p>
            <ul className="meta-list">
              <li>
                <span>Photos</span>
                <strong>{s.photos.toLocaleString()}</strong>
              </li>
              <li>
                <span>Videos</span>
                <strong>{s.videos.toLocaleString()}</strong>
              </li>
              <li>
                <span>Folders</span>
                <strong>{s.folders}</strong>
              </li>
              <li>
                <span>Last sync</span>
                <strong>{formatDate(s.lastSync)}</strong>
              </li>
              <li>
                <span>Storage</span>
                <strong>{s.usedGb} GB indexed</strong>
              </li>
            </ul>
            <div className="source-actions">
              <button type="button" onClick={() => setSyncing(s.id)}>
                <RefreshCw size={14} /> Sync now
              </button>
              <button type="button" onClick={() => setFolderOpen(s.id)}>
                Select folders
              </button>
              <button type="button">Re-index</button>
              <button type="button">Disconnect</button>
            </div>
            {syncing === s.id && (
              <div className="sync-progress">
                <small>{STAGES[Math.min(stage, STAGES.length) - 1] ?? 'Starting…'}</small>
                <div className="meter-track">
                  <i style={{ width: `${(stage / STAGES.length) * 100}%` }} />
                </div>
              </div>
            )}
          </article>
        ))}
      </div>
      {folderOpen && (
        <div className="collection-overlay" onClick={() => setFolderOpen(null)}>
          <div className="folder-modal" onClick={(e) => e.stopPropagation()}>
            <h3>Select folders to sync</h3>
            <FolderTree />
            <button type="button" className="organize-button" onClick={() => setFolderOpen(null)}>
              Save selection
            </button>
          </div>
        </div>
      )}
    </div>
  )
}

function FolderTree() {
  return (
    <ul className="folder-tree">
      <li>
        <label>
          <input type="checkbox" defaultChecked /> Client Projects
        </label>
        <ul>
          <li>
            <label>
              <input type="checkbox" defaultChecked /> Switzerland
            </label>
            <ul>
              <li>
                <label>
                  <input type="checkbox" defaultChecked /> Final Videos
                </label>
              </li>
              <li>
                <label>
                  <input type="checkbox" /> RAW Stills
                </label>
              </li>
            </ul>
          </li>
          <li>
            <label>
              <input type="checkbox" /> Social Exports
            </label>
          </li>
        </ul>
      </li>
      <li>
        <label>
          <input type="checkbox" /> Archive / 2024
        </label>
      </li>
    </ul>
  )
}