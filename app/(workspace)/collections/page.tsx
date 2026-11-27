'use client'

import Link from 'next/link'
import { useState } from 'react'
import { Plus, Sparkles } from 'lucide-react'
import { useArchive } from '@/lib/archive-context'
import { formatDate } from '@/lib/format'
import { MOCK_ASSETS } from '@/lib/mock-data'
import { SOURCE_LABEL } from '@/lib/types'

export default function CollectionsPage() {
  const { collections, addCollection, updateCollection, assets } = useArchive()
  const [editing, setEditing] = useState<string | null>(null)
  const [name, setName] = useState('')
  const [desc, setDesc] = useState('')

  const saveNew = () => {
    if (!name.trim()) return
    addCollection(name.trim(), desc.trim() || 'A new curated set from your archive.')
    setName('')
    setDesc('')
  }

  return (
    <div className="collections-page">
      <header className="page-header">
        <div>
          <div className="eyebrow">
            <span className="eyebrow-line" /> SMART COLLECTIONS
          </div>
          <h1>Editorial albums across your archive</h1>
          <p>Virtual collections — cloud originals stay untouched.</p>
        </div>
        <Link href="/canvas" className="organize-button" style={{ textDecoration: 'none' }}>
          <Sparkles size={15} /> Open in canvas
        </Link>
      </header>

      <CollectionsNewForm name={name} setName={setName} desc={desc} setDesc={setDesc} onSave={saveNew} />

      <div className="collections-grid">
        {collections.map((col) => {
          const coverAssets = col.coverAssetIds.map((id) => assets.find((a) => a.id === id) ?? MOCK_ASSETS[0])
          const photoCount = assets.filter((a) => a.collectionIds.includes(col.id) && a.mediaType === 'photo').length
          const videoCount = assets.filter((a) => a.collectionIds.includes(col.id) && a.mediaType === 'video').length
          return (
            <article key={col.id} className="collection-card">
              <div className="collection-mosaic">
                {coverAssets.slice(0, 4).map((a, i) => (
                  <img key={`${col.id}-${i}`} src={a.thumbnail} alt="" style={{ gridArea: `a${i + 1}` }} />
                ))}
              </div>
              <div className="collection-body">
                {editing === col.id ? (
                  <CollectionsEditForm
                    defaultName={col.name}
                    defaultDesc={col.description}
                    onSave={(n, d) => {
                      updateCollection(col.id, { name: n, description: d })
                      setEditing(null)
                    }}
                  />
                ) : (
                  <>
                    <div className="collection-type">{col.type === 'ai' ? 'AI generated' : col.type === 'smart' ? 'Smart rules' : 'Manual'}</div>
                    <h2>{col.name}</h2>
                    <p>{col.description}</p>
                    <ul className="collection-stats">
                      <li>{photoCount} photos</li>
                      <li>{videoCount} videos</li>
                      <li>{col.sourceIds.map((s) => SOURCE_LABEL[s]).join(' · ')}</li>
                      <li>Updated {formatDate(col.updatedAt)}</li>
                    </ul>
                    <div className="collection-actions">
                      <button type="button" onClick={() => setEditing(col.id)}>
                        Edit
                      </button>
                      <Link href="/canvas">View in canvas</Link>
                    </div>
                  </>
                )}
              </div>
            </article>
          )
        })}
      </div>
    </div>
  )
}

function CollectionsNewForm({
  name,
  setName,
  desc,
  setDesc,
  onSave,
}: {
  name: string
  setName: (v: string) => void
  desc: string
  setDesc: (v: string) => void
  onSave: () => void
}) {
  return (
    <CollectionsFormPanel name={name} setName={setName} desc={desc} setDesc={setDesc} onSave={onSave} />
  )
}

function CollectionsFormPanel({
  name,
  setName,
  desc,
  setDesc,
  onSave,
}: {
  name: string
  setName: (v: string) => void
  desc: string
  setDesc: (v: string) => void
  onSave: () => void
}) {
  return (
    <CollectionsFormFields name={name} setName={setName} desc={desc} setDesc={setDesc} onSave={onSave} />
  )
}

function CollectionsFormFields({
  name,
  setName,
  desc,
  setDesc,
  onSave,
}: {
  name: string
  setName: (v: string) => void
  desc: string
  setDesc: (v: string) => void
  onSave: () => void
}) {
  return (
    <div className="new-collection">
      <Plus size={16} />
      <input placeholder="Collection name" value={name} onChange={(e) => setName(e.target.value)} />
      <input placeholder="Description" value={desc} onChange={(e) => setDesc(e.target.value)} />
      <button type="button" onClick={onSave}>
        Create collection
      </button>
    </div>
  )
}

function CollectionsEditForm({
  defaultName,
  defaultDesc,
  onSave,
}: {
  defaultName: string
  defaultDesc: string
  onSave: (name: string, desc: string) => void
}) {
  const [n, setN] = useState(defaultName)
  const [d, setD] = useState(defaultDesc)
  return (
    <div className="edit-collection">
      <input value={n} onChange={(e) => setN(e.target.value)} />
      <textarea value={d} onChange={(e) => setD(e.target.value)} rows={3} />
      <button type="button" onClick={() => onSave(n, d)}>
        Save
      </button>
    </div>
  )
}