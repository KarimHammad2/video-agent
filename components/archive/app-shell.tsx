'use client'

import { useState } from 'react'
import { usePathname } from 'next/navigation'
import { CircleHelp, Command, Search } from 'lucide-react'
import { Sidebar } from './sidebar'
import { CommandPalette } from './command-palette'

const TITLES: Record<string, string> = {
  '/': 'Overview',
  '/discover': 'Discover',
  '/canvas': 'Media Canvas',
  '/media': 'All Media',
  '/collections': 'Smart Collections',
  '/photos': 'Photos',
  '/videos': 'Videos',
  '/duplicates': 'Duplicates',
  '/recent': 'Recently Added',
  '/favorites': 'Favorites',
  '/folders': 'Original Folders',
  '/sources': 'Connected Sources',
  '/settings': 'Settings',
}

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname()
  const [sidebarOpen, setSidebarOpen] = useState(true)
  const [paletteOpen, setPaletteOpen] = useState(false)
  const title = TITLES[pathname] ?? (pathname.startsWith('/media/') ? 'Media Detail' : 'Workspace')

  return (
    <main className="archive-shell">
      <Sidebar open={sidebarOpen} onToggle={() => setSidebarOpen((v) => !v)} />
      <section className="workspace">
        <header className="topbar">
          <div className="breadcrumbs">
            <span>Workspace</span>
            <i>/</i>
            <strong>{title}</strong>
          </div>
          <div className="topbar-actions">
            <button type="button" className="search-trigger" onClick={() => setPaletteOpen(true)}>
              <Search size={15} />
              <span>Search your archive</span>
              <kbd>
                <Command size={10} /> K
              </kbd>
            </button>
            <button type="button" className="help-button" aria-label="Help">
              <CircleHelp size={17} />
            </button>
            <div className="top-avatar">NW</div>
          </div>
        </header>
        <div className="page-scroll">{children}</div>
      </section>
      <CommandPalette open={paletteOpen} onOpenChange={setPaletteOpen} />
    </main>
  )
}