'use client'

import { MediaLibrary } from '@/components/media/media-library'
import { useArchive } from '@/lib/archive-context'

export default function PhotosPage() {
  const { assets } = useArchive()
  return <MediaLibrary initialItems={assets.filter((a) => a.mediaType === 'photo')} title="Photos" subtitle="18,429 indexed photographs." />
}