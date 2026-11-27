'use client'

import { Suspense, use } from 'react'
import { useSearchParams } from 'next/navigation'
import { getAsset, MOCK_ASSETS } from '@/lib/mock-data'
import { PhotoViewer } from '@/components/photo/photo-viewer'
import { VideoWorkspace } from '@/components/video/video-workspace'

export default function MediaDetailPage({ params }: { params: Promise<{ id: string }> }) {
  return (
    <Suspense fallback={<div className="archive-loading">Loading media…</div>}>
      <MediaDetailInner params={params} />
    </Suspense>
  )
}

function MediaDetailInner({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params)
  const search = useSearchParams()
  const asset = getAsset(id)
  const start = Number(search.get('t') ?? 0)
  const end = Number(search.get('end') ?? 0)
  const highlight = end > start ? { start, end } : undefined

  if (!asset) {
    return (
      <div className="library-page">
        <h1>Asset not found</h1>
        <p>This ID is not in the mock archive.</p>
      </div>
    )
  }

  const siblings = MOCK_ASSETS.filter((a) => a.mediaType === asset.mediaType)

  if (asset.mediaType === 'video') {
    return <VideoWorkspace asset={asset} initialTime={start} highlightRange={highlight} />
  }

  return <PhotoViewer asset={asset} siblings={siblings} />
}