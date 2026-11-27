'use client'

import { MediaLibrary } from '@/components/media/media-library'
import { useArchive } from '@/lib/archive-context'

export default function VideosPage() {
  const { assets } = useArchive()
  return <MediaLibrary initialItems={assets.filter((a) => a.mediaType === 'video')} title="Videos" subtitle="Scene-aware video with transcripts and moments." />
}