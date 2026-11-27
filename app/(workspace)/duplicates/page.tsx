'use client'

import { useState } from 'react'
import { useArchive } from '@/lib/archive-context'
import { DUPLICATE_GROUPS } from '@/lib/mock-data'
import { formatBytes, formatDate } from '@/lib/format'
import { SOURCE_LABEL } from '@/lib/types'

export default function DuplicatesPage() {
  const { assets } = useArchive()
  const [ignored, setIgnored] = useState<Set<string>>(new Set())
  const [confirm, setConfirm] = useState<string | null>(null)

  return (
    <div className="duplicates-page">
      <header className="page-header">
        <div>
          <div className="eyebrow">
            <span className="eyebrow-line" /> DUPLICATES
          </div>
          <h1>Duplicate management</h1>
          <p>Compare versions and mark preferred masters. Deletion remains simulated.</p>
        </div>
      </header>
      <div className="duplicate-groups">
        {DUPLICATE_GROUPS.filter((g) => !ignored.has(g.id)).map((group) => (
          <article key={group.id} className="duplicate-group">
            <header>
              <strong>{group.kind.replace('_', ' ')}</strong>
              <span>{group.similarity}% similarity</span>
              <button type="button" onClick={() => setIgnored(new Set(ignored).add(g.id))}>
                Ignore group
              </button>
            </header>
            <div className="duplicate-compare">
              {group.assetIds.map((id) => {
                const asset = assets.find((a) => a.id === id) ?? assets[0]
                const best = id === group.suggestedBestId
                return (
                  <DuplicatesCard
                    key={id}
                    asset={asset}
                    best={best}
                    onSimulatedDelete={() => setConfirm(id)}
                  />
                )
              })}
            </div>
          </article>
        ))}
      </div>
      {confirm && (
        <div className="collection-overlay" onClick={() => setConfirm(null)}>
          <div className="clip-dialog" onClick={(e) => e.stopPropagation()}>
            <h3>Confirm simulated delete</h3>
            <p>No cloud files are removed in this prototype. This action is for workflow demonstration only.</p>
            <button type="button" className="organize-button" onClick={() => setConfirm(null)}>
              Understood
            </button>
          </div>
        </div>
      )}
    </div>
  )
}

function DuplicatesCard({
  asset,
  best,
  onSimulatedDelete,
}: {
  asset: ReturnType<typeof useArchive>['assets'][0]
  best: boolean
  onSimulatedDelete: () => void
}) {
  return (
    <div className={`dup-card ${best ? 'is-best' : ''}`}>
      <img src={asset.thumbnail} alt="" />
      {best && <span className="best-badge">Suggested best</span>}
      <ul>
        <li>{asset.fileName}</li>
        <li>{SOURCE_LABEL[asset.source]}</li>
        <li>
          {asset.width}×{asset.height}
        </li>
        <li>{formatBytes(asset.fileSizeMb)}</li>
        <li>{formatDate(asset.uploadDate)}</li>
        <li>{asset.folderPath}</li>
      </ul>
      <button type="button" onClick={onSimulatedDelete}>
        Mark for review
      </button>
    </div>
  )
}