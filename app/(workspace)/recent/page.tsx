'use client'

import { useMemo } from 'react'
import { MediaLibrary } from '@/components/media/media-library'
import { useArchive } from '@/lib/archive-context'

export default function RecentPage() {
  const { assets } = useArchive()
  const recent = useMemo(() => [...assets].sort((a, b) => +new Date(b.uploadDate) - +new Date(a.uploadDate)).slice(0, 120), [assets])
  return <MediaLibrary initialItems={recent} title="Recently Added" />
}