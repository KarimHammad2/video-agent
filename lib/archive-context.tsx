'use client'

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import type { Collection, MediaAsset } from './types'
import { COLLECTIONS, MOCK_ASSETS } from './mock-data'

const STORAGE_KEY = 'archive-workspace-ccbg-v3'

type Persisted = {
  favorites: string[]
  collections: Collection[]
  darkMode: boolean
}

type ArchiveContextValue = {
  assets: MediaAsset[]
  collections: Collection[]
  favorites: Set<string>
  darkMode: boolean
  toggleFavorite: (id: string) => void
  setDarkMode: (v: boolean) => void
  addCollection: (name: string, description: string) => void
  updateCollection: (id: string, patch: Partial<Pick<Collection, 'name' | 'description'>>) => void
  addToCollection: (collectionId: string, assetId: string) => void
  recentSearches: string[]
  pushRecentSearch: (q: string) => void
}

const ArchiveContext = createContext<ArchiveContextValue | null>(null)

function loadPersisted(): Persisted {
  if (typeof window === 'undefined') {
    return { favorites: [], collections: COLLECTIONS, darkMode: false }
  }
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw)
      return { favorites: MOCK_ASSETS.filter((a) => a.favorite).map((a) => a.id), collections: COLLECTIONS, darkMode: false }
    const data = JSON.parse(raw) as Persisted
    return { ...data, darkMode: data.darkMode ?? false }
  } catch {
    return { favorites: [], collections: COLLECTIONS, darkMode: false }
  }
}

export function ArchiveProvider({ children }: { children: React.ReactNode }) {
  const [persisted, setPersisted] = useState<Persisted | null>(null)
  const [recentSearches, setRecentSearches] = useState<string[]>([])

  useEffect(() => {
    setPersisted(loadPersisted())
  }, [])

  useEffect(() => {
    if (!persisted) return
    localStorage.setItem(STORAGE_KEY, JSON.stringify(persisted))
    document.documentElement.classList.toggle('dark', persisted.darkMode)
  }, [persisted])

  const favorites = useMemo(() => new Set(persisted?.favorites ?? []), [persisted])

  const assets = useMemo(
    () =>
      MOCK_ASSETS.map((a) => ({
        ...a,
        favorite: favorites.has(a.id) || a.favorite,
        collectionIds: [
          ...a.collectionIds,
          ...(persisted?.collections ?? COLLECTIONS)
            .filter((c) => c.coverAssetIds.includes(a.id))
            .map((c) => c.id),
        ].filter((v, i, arr) => arr.indexOf(v) === i),
      })),
    [favorites, persisted?.collections],
  )

  const toggleFavorite = useCallback((id: string) => {
    setPersisted((p) => {
      if (!p) return p
      const next = new Set(p.favorites)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return { ...p, favorites: [...next] }
    })
  }, [])

  const setDarkMode = useCallback((v: boolean) => {
    setPersisted((p) => (p ? { ...p, darkMode: v } : p))
  }, [])

  const addCollection = useCallback((name: string, description: string) => {
    setPersisted((p) => {
      if (!p) return p
      const col: Collection = {
        id: `col-${Date.now()}`,
        name,
        description,
        type: 'manual',
        coverAssetIds: assets.slice(0, 3).map((a) => a.id),
        sourceIds: ['google_drive'],
        updatedAt: new Date().toISOString().slice(0, 10),
      }
      return { ...p, collections: [col, ...p.collections] }
    })
  }, [assets])

  const updateCollection = useCallback((id: string, patch: Partial<Pick<Collection, 'name' | 'description'>>) => {
    setPersisted((p) =>
      p
        ? {
            ...p,
            collections: p.collections.map((c) => (c.id === id ? { ...c, ...patch, updatedAt: new Date().toISOString().slice(0, 10) } : c)),
          }
        : p,
    )
  }, [])

  const addToCollection = useCallback((collectionId: string, assetId: string) => {
    setPersisted((p) =>
      p
        ? {
            ...p,
            collections: p.collections.map((c) =>
              c.id === collectionId ? { ...c, coverAssetIds: [...new Set([...c.coverAssetIds, assetId])].slice(0, 8) } : c,
            ),
          }
        : p,
    )
  }, [])

  const pushRecentSearch = useCallback((q: string) => {
    const trimmed = q.trim()
    if (!trimmed) return
    setRecentSearches((prev) => [trimmed, ...prev.filter((x) => x !== trimmed)].slice(0, 8))
  }, [])

  if (!persisted) {
    return <div className="archive-loading">Loading workspace…</div>
  }

  return (
    <ArchiveContext.Provider
      value={{
        assets,
        collections: persisted.collections,
        favorites,
        darkMode: persisted.darkMode,
        toggleFavorite,
        setDarkMode,
        addCollection,
        updateCollection,
        addToCollection,
        recentSearches,
        pushRecentSearch,
      }}
    >
      {children}
    </ArchiveContext.Provider>
  )
}

export function useArchive() {
  const ctx = useContext(ArchiveContext)
  if (!ctx) throw new Error('useArchive must be used within ArchiveProvider')
  return ctx
}