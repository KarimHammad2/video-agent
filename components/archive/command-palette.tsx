'use client'

import { useEffect, useMemo, useState } from 'react'
import { useRouter } from 'next/navigation'
import { Command } from 'cmdk'
import { FolderOpen, Image as ImageIcon, Play, Search, Video } from 'lucide-react'
import { useArchive } from '@/lib/archive-context'
import { COLLECTIONS } from '@/lib/mock-data'
import { SOURCE_LABEL } from '@/lib/types'

const PAGES = [
  { href: '/', label: 'Overview' },
  { href: '/discover', label: 'Discover' },
  { href: '/canvas', label: 'Media Canvas' },
  { href: '/media', label: 'All Media' },
  { href: '/collections', label: 'Smart Collections' },
  { href: '/sources', label: 'Connected Sources' },
  { href: '/settings', label: 'Settings' },
]

export function CommandPalette({ open, onOpenChange }: { open: boolean; onOpenChange: (v: boolean) => void }) {
  const router = useRouter()
  const { assets } = useArchive()
  const [query, setQuery] = useState('')

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        onOpenChange(!open)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open, onOpenChange])

  const filtered = useMemo(() => {
    const q = query.toLowerCase()
    if (!q) return assets.slice(0, 12)
    return assets
      .filter(
        (a) =>
          a.fileName.toLowerCase().includes(q) ||
          a.aiDescription.toLowerCase().includes(q) ||
          a.tags.some((t) => t.includes(q)),
      )
      .slice(0, 16)
  }, [assets, query])

  if (!open) return null

  return (
    <div className="command-overlay" role="presentation" onClick={() => onOpenChange(false)}>
      <div className="command-panel" onClick={(e) => e.stopPropagation()}>
        <Command label="Global search" shouldFilter={false}>
          <div className="command-input-wrap">
            <Search size={16} />
            <Command.Input value={query} onValueChange={setQuery} placeholder="Search media, collections, pages…" />
            <kbd>esc</kbd>
          </div>
          <Command.List>
            <Command.Empty>No results.</Command.Empty>
            <Command.Group heading="Pages">
              {PAGES.filter((p) => p.label.toLowerCase().includes(query.toLowerCase()) || !query).map((p) => (
                <Command.Item
                  key={p.href}
                  value={`page-${p.label}`}
                  onSelect={() => {
                    router.push(p.href)
                    onOpenChange(false)
                  }}
                >
                  <Search size={14} />
                  {p.label}
                </Command.Item>
              ))}
            </Command.Group>
            <Command.Group heading="Collections">
              {COLLECTIONS.filter((c) => c.name.toLowerCase().includes(query.toLowerCase()) || !query)
                .slice(0, 6)
                .map((c) => (
                  <Command.Item
                    key={c.id}
                    value={`col-${c.name}`}
                    onSelect={() => {
                      router.push('/collections')
                      onOpenChange(false)
                    }}
                  >
                    <FolderOpen size={14} />
                    {c.name}
                  </Command.Item>
                ))}
            </Command.Group>
            <Command.Group heading="Media">
              {filtered.map((a) => (
                <Command.Item
                  key={a.id}
                  value={`asset-${a.id}`}
                  onSelect={() => {
                    router.push(a.mediaType === 'video' ? `/media/${a.id}` : `/media/${a.id}`)
                    onOpenChange(false)
                  }}
                >
                  {a.mediaType === 'video' ? <Video size={14} /> : <ImageIcon size={14} />}
                  <span className="command-item-main">{a.fileName}</span>
                  <small>{SOURCE_LABEL[a.source]}</small>
                  {a.mediaType === 'video' && <Play size={12} className="command-play" />}
                </Command.Item>
              ))}
            </Command.Group>
          </Command.List>
        </Command>
      </div>
    </div>
  )
}