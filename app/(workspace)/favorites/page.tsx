'use client'

import { MediaLibrary } from '@/components/media/media-library'
import { useArchive } from '@/lib/archive-context'

export default function FavoritesPage() {
  const { assets, favorites } = useArchive()
  return <MediaLibrary initialItems={assets.filter((a) => favorites.has(a.id))} title="Favorites" />
}