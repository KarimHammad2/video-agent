import type { MediaAsset, SearchInterpretation, VideoMoment } from './types'
import { ALPINE_VIDEO_ID, MOCK_ASSETS, POOL_MOMENTS } from './mock-data'
import { formatDuration } from './format'

export interface SearchResult {
  assets: MediaAsset[]
  interpretation: SearchInterpretation
  moments: { assetId: string; fileName: string; moments: VideoMoment[] }[]
  relatedCollectionIds: string[]
}

function normalize(q: string) {
  return q.toLowerCase().trim()
}

export function searchArchive(query: string): SearchResult {
  const q = normalize(query)
  const mediaHint =
    q.includes('video') || q.includes('videos') ? 'video' : q.includes('photo') || q.includes('photos') ? 'photo' : undefined
  const tokens = q
    .split(/\s+/)
    .filter(Boolean)
    .filter((t) => !['video', 'videos', 'photo', 'photos'].includes(t))

  let assets = MOCK_ASSETS.filter((asset) => {
    if (mediaHint && asset.mediaType !== mediaHint) return false
    const haystack = [
      asset.fileName,
      asset.aiDescription,
      asset.category,
      asset.project,
      asset.location,
      asset.tags.join(' '),
      asset.transcript?.map((t) => t.text).join(' ') ?? '',
      asset.scenes?.map((s) => s.title + ' ' + s.description).join(' ') ?? '',
    ]
      .join(' ')
      .toLowerCase()
    return tokens.every((t) => haystack.includes(t))
  })

  if (assets.length === 0 && q.length > 0) {
    assets = MOCK_ASSETS.filter((asset) => tokens.some((t) => asset.aiDescription.toLowerCase().includes(t) || asset.tags.some((tag) => tag.includes(t)))).slice(0, 48)
  }

  const poolQuery = q.includes('pool') || q.includes('swimming')
  const moments =
    poolQuery
      ? [{ assetId: ALPINE_VIDEO_ID, fileName: 'Alpine Residence — Property Tour.mp4', moments: POOL_MOMENTS }]
      : assets
          .filter((a) => a.scenes?.length)
          .slice(0, 3)
          .map((a) => ({
            assetId: a.id,
            fileName: a.fileName,
            moments: (a.scenes ?? []).slice(0, 2).map((s) => ({
              startSec: s.startSec,
              endSec: s.endSec,
              label: s.description,
            })),
          }))

  const interpretation: SearchInterpretation = {
    query,
    summary: poolQuery
      ? 'Videos and scenes where outdoor pools, terraces, or water features appear in property and travel footage.'
      : tokens.length
        ? `Assets matching ${tokens.slice(0, 4).join(', ')} across descriptions, tags, transcripts, and filenames.`
        : 'Browse your full archive.',
    relatedConcepts: poolQuery
      ? ['infinity pool', 'property tour', 'terrace', 'alpine exterior', 'aerial']
      : ['architecture', 'interior', 'drone', 'portrait', 'client project'],
    mediaType: q.includes('video') ? 'video' : q.includes('photo') ? 'photo' : undefined,
  }

  const relatedCollectionIds = [...new Set(assets.flatMap((a) => a.collectionIds))].slice(0, 6)

  return { assets, interpretation, moments, relatedCollectionIds }
}

export function formatMomentRange(startSec: number, endSec: number): string {
  return `${formatDuration(startSec)}–${formatDuration(endSec)}`
}