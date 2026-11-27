'use client'

import { useState } from 'react'
import Link from 'next/link'
import { ChevronRight, Folder } from 'lucide-react'
import { useArchive } from '@/lib/archive-context'
import { SOURCE_LABEL } from '@/lib/types'

type View = 'folders' | 'collections' | 'archive'

const TREE: Record<string, { name: string; children?: string[] }> = {
  root: { name: 'Google Drive', children: ['client', 'archive'] },
  client: { name: 'Client Projects', children: ['ch', 'social'] },
  ch: { name: 'Switzerland', children: ['final', 'raw'] },
  final: { name: 'Final Videos' },
  raw: { name: 'RAW Stills' },
  social: { name: 'Social Exports' },
  archive: { name: 'Archive / 2024' },
}

export default function FoldersPage() {
  const { assets, collections } = useArchive()
  const [view, setView] = useState<View>('folders')
  const [path, setPath] = useState<string[]>(['root', 'client', 'ch'])
  const current = path[path.length - 1]
  const node = TREE[current]
  const crumbs = path.map((id) => TREE[id].name)

  return (
    <div className="folders-page">
      <header className="page-header">
        <div>
          <div className="eyebrow">
            <span className="eyebrow-line" /> ORIGINAL FOLDERS
          </div>
          <h1>Storage browser</h1>
          <p>Original cloud folders are distinct from virtual AI collections.</p>
        </div>
        <div className="view-switch">
          {(['folders', 'collections', 'archive'] as View[]).map((v) => (
            <button key={v} type="button" className={view === v ? 'active' : ''} onClick={() => setView(v)}>
              {v === 'folders' ? 'Original folders' : v === 'collections' ? 'AI collections' : 'Unified archive'}
            </button>
          ))}
        </div>
      </header>

      {view === 'folders' && (
        <>
          <nav className="breadcrumbs crumb-nav" aria-label="Breadcrumb">
            {crumbs.map((c, i) => (
              <span key={c}>
                {i > 0 && <ChevronRight size={12} />}
                <button type="button" onClick={() => setPath(path.slice(0, i + 1))}>
                  {c}
                </button>
              </span>
            ))}
          </nav>
          <p className="crumb-note">Viewing original storage — not a virtual collection.</p>
          <div className="folder-children">
            {node.children?.map((child) => (
              <button key={child} type="button" className="folder-row" onClick={() => setPath([...path, child])}>
                <Folder size={16} />
                {TREE[child].name}
              </button>
            ))}
          </div>
          <FoldersPreviewGrid assets={assets.filter((a) => a.folderPath.toLowerCase().includes('switzerland')).slice(0, 12)} />
        </>
      )}

      {view === 'collections' && (
        <ul className="folder-collection-list">
          {collections.map((c) => (
            <li key={c.id}>
              <strong>{c.name}</strong>
              <small>Virtual · {c.type}</small>
            </li>
          ))}
        </ul>
      )}

      {view === 'archive' && (
        <FoldersPreviewGrid assets={assets.slice(0, 24)} />
      )}
    </div>
  )
}

function FoldersPreviewGrid({ assets }: { assets: ReturnType<typeof useArchive>['assets'] }) {
  return (
    <div className="folder-previews">
      {assets.map((a) => (
        <Link key={a.id} href={`/media/${a.id}`} className="folder-file">
          <img src={a.thumbnail} alt="" />
          <div>
            <strong>{a.fileName}</strong>
            <small>{SOURCE_LABEL[a.source]}</small>
          </div>
        </Link>
      ))}
    </div>
  )
}