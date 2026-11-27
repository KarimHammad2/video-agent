export type MediaSource = 'google_drive' | 'dropbox' | 'vimeo'

export type MediaType = 'photo' | 'video'

export type CollectionType = 'manual' | 'ai' | 'smart'

export interface VideoScene {
  id: string
  startSec: number
  endSec: number
  title: string
  description: string
  subjects: string[]
  tags: string[]
}

export interface TranscriptSegment {
  id: string
  startSec: number
  endSec: number
  speaker: string
  text: string
}

export interface VideoMoment {
  startSec: number
  endSec: number
  label: string
}

export interface MediaAsset {
  id: string
  fileName: string
  mediaType: MediaType
  thumbnail: string
  previewUrl: string
  downloadUrl: string
  source: MediaSource
  folderPath: string
  captureDate: string
  uploadDate: string
  width: number
  height: number
  fileSizeMb: number
  durationSec?: number
  aiDescription: string
  tags: string[]
  collectionIds: string[]
  favorite: boolean
  indexed: boolean
  scenes?: VideoScene[]
  transcript?: TranscriptSegment[]
  similarIds: string[]
  duplicateGroupId?: string
  unsplashId?: string
  project?: string
  location?: string
  category: string
}

export interface Collection {
  id: string
  name: string
  description: string
  type: CollectionType
  coverAssetIds: string[]
  sourceIds: MediaSource[]
  updatedAt: string
  rule?: string
}

export interface DuplicateGroup {
  id: string
  kind: 'exact' | 'visual' | 'video' | 'version'
  assetIds: string[]
  suggestedBestId: string
  similarity: number
}

export interface SearchInterpretation {
  query: string
  summary: string
  relatedConcepts: string[]
  mediaType?: MediaType
  sources?: MediaSource[]
}

export const SOURCE_LABEL: Record<MediaSource, string> = {
  google_drive: 'Google Drive',
  dropbox: 'Dropbox',
  vimeo: 'Vimeo',
}