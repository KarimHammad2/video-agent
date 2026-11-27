'use client'

import Link from 'next/link'
import { CcbgLogo } from '@/components/brand/ccbg-logo'
import { SourceIcon } from '@/components/brand/source-icon'
import { usePathname } from 'next/navigation'
import {
  Copy,
  FolderOpen,
  HardDrive,
  Heart,
  Image as ImageIcon,
  Layers2,
  MoreHorizontal,
  Move,
  Plus,
  Search,
  Settings,
  Sparkles,
  Video,
  Clock,
  Grid2X2,
} from 'lucide-react'
import { STATS } from '@/lib/mock-data'
import { cn } from '@/lib/utils'

const primary = [
  { href: '/', label: 'Overview', icon: Grid2X2 },
  { href: '/discover', label: 'Discover', icon: Search },
  { href: '/canvas', label: 'Media Canvas', icon: Layers2 },
  { href: '/media', label: 'All Media', icon: ImageIcon, badge: '24.8k' },
  { href: '/collections', label: 'Smart Collections', icon: FolderOpen },
  { href: '/photos', label: 'Photos', icon: ImageIcon },
  { href: '/videos', label: 'Videos', icon: Video },
  { href: '/duplicates', label: 'Duplicates', icon: Copy, badge: '18' },
  { href: '/recent', label: 'Recently Added', icon: Clock },
  { href: '/favorites', label: 'Favorites', icon: Heart },
  { href: '/folders', label: 'Original Folders', icon: HardDrive },
  { href: '/sources', label: 'Connected Sources', icon: Sparkles },
  { href: '/settings', label: 'Settings', icon: Settings },
]

export function Sidebar({ open, onToggle }: { open: boolean; onToggle: () => void }) {
  const pathname = usePathname()

  return (
    <aside className={cn('sidebar', !open && 'sidebar--closed')}>
      <div className={cn('brand-row', open && 'brand-row--open')}>
        {open ? (
          <>
            <Link href="/" className="brand-logo-link" aria-label="Child Care Business Growth — home">
              <CcbgLogo />
            </Link>
            <button className="icon-button sidebar-toggle" aria-label="Collapse navigation" type="button" onClick={onToggle}>
              <Move size={15} />
            </button>
          </>
        ) : (
          <Link href="/" className="brand-mark-collapsed" aria-label="Home">
            <CcbgLogo variant="mark" />
          </Link>
        )}
      </div>
      {open ? (
        <>
          <div className="nav-label">WORKSPACE</div>
          <nav className="main-nav" aria-label="Main navigation">
            {primary.slice(0, 5).map(({ href, label, icon: Icon, badge }) => (
              <Link key={href} href={href} className={cn('nav-item', pathname === href && 'is-active')}>
                <Icon size={17} />
                <span>{label}</span>
                {badge && <small>{badge}</small>}
              </Link>
            ))}
          </nav>
          <div className="nav-label collections-label">
            LIBRARY{' '}
            <button type="button" aria-label="Add collection">
              <Plus size={13} />
            </button>
          </div>
          <nav className="main-nav" aria-label="Library">
            {primary.slice(5, 10).map(({ href, label, icon: Icon, badge }) => (
              <Link key={href} href={href} className={cn('nav-item', pathname === href && 'is-active')}>
                <Icon size={17} />
                <span>{label}</span>
                {badge && <small>{badge}</small>}
              </Link>
            ))}
          </nav>
          <div className="nav-label source-label">
            CONNECTED SOURCES{' '}
            <Link href="/sources" aria-label="Manage sources">
              <Plus size={13} />
            </Link>
          </div>
          <Link href="/sources" className="source-row">
            <span className="source-logo source-logo--icon">
              <SourceIcon source="google_drive" title="Google Drive" />
            </span>
            <span>Google Drive</span>
            <i className="status-dot" />
            <small>12,408</small>
          </Link>
          <Link href="/sources" className="source-row">
            <span className="source-logo source-logo--icon">
              <SourceIcon source="dropbox" title="Dropbox" />
            </span>
            <span>Dropbox</span>
            <i className="status-dot" />
            <small>8,216</small>
          </Link>
          <Link href="/sources" className="source-row">
            <span className="source-logo source-logo--icon">
              <SourceIcon source="vimeo" title="Vimeo" />
            </span>
            <span>Vimeo</span>
            <i className="status-dot" />
            <small>4,238</small>
          </Link>
          <p className="nav-label" style={{ marginTop: 8 }}>
            INTEGRATIONS
          </p>
          <nav className="main-nav">
            {primary.slice(10).map(({ href, label, icon: Icon }) => (
              <Link key={href} href={href} className={cn('nav-item', pathname === href && 'is-active')}>
                <Icon size={17} />
                <span>{label}</span>
              </Link>
            ))}
          </nav>
          <div className="sidebar-bottom">
            <div className="storage-meter">
              <div>
                <span>Storage indexed</span>
                <strong>{STATS.indexedPercent}%</strong>
              </div>
              <div className="meter-track">
                <i />
              </div>
              <small>{STATS.total.toLocaleString()} of 25,900 assets</small>
            </div>
            <button type="button" className="profile-row">
              <div className="profile-avatar">NW</div>
              <span>
                <strong>Nick Williams</strong>
                <small>Growth plan</small>
              </span>
              <MoreHorizontal size={16} />
            </button>
          </div>
        </>
      ) : (
        <div className="collapsed-nav">
          <button className="icon-button" type="button" aria-label="Expand navigation" onClick={onToggle}>
            <Move size={17} />
          </button>
          {primary.map(({ href, label, icon: Icon }) => (
            <Link key={href} href={href} className={cn('collapsed-item', pathname === href && 'is-active')} aria-label={label} title={label}>
              <Icon size={18} />
            </Link>
          ))}
        </div>
      )}
    </aside>
  )
}