import type { Collection, DuplicateGroup, MediaAsset, MediaSource, VideoMoment } from './types'

const PHOTOS = [
  'photo-1600210492486-724fe5c67fb0','photo-1600607687939-ce8a6c25118c','photo-1600566753086-00f18fb6b3ea','photo-1600607687920-4e2a09cf159d','photo-1600566753190-17f0baa2a6c3','photo-1600607687644-c7171b42498f',
  'photo-1470770841072-f978cf4d019e','photo-1500530855697-b586d89ba3ee','photo-1464822759023-fed622ff2c3b','photo-1472396961693-142e6e269027','photo-1519681393784-d120267933ba',
  'photo-1534528741775-53994a69daeb','photo-1500648767791-00dcc994a43e','photo-1531123897727-8f129e1688ce','photo-1524504388940-b1c1722653e1','photo-1506794778202-cad84cf45f1d','photo-1529139574466-a303027c1d8b',
  'photo-1511818966892-d7d671e672a2','photo-1487958449943-2429e8be8625','photo-1518005020951-eccb494ad742','photo-1497366754035-f200968a6e72','photo-1497366216548-37526070297c',
  'photo-1511795409834-ef04bbd61622','photo-1519167758481-83f550bb49b3','photo-1519741497674-611481863552','photo-1464366400600-7168b8af9bc3','photo-1511578314322-379afb476865',
  'photo-1521737711867-e3b97375f902','photo-1522071820081-009f0129c71c','photo-1528605248644-14dd04022da1','photo-1516321318423-f06f85e504b3','photo-1500534314209-a25ddb2bd429',
  'photo-1560448204-e02f11c3d0e2','photo-1564013799919-ab600027ffc6','photo-1613490493576-2f3b5b8b8b8b','photo-1600585154340-be6161a56a0c','photo-1600607688960-aac0e0e0e0e0',
  'photo-1600047509807-ba8f84d70045','photo-1600573472591-eeef8e0f0f0f','photo-1600585152915-d208bec867a1','photo-1582268611958-ebfd161ef9cf','photo-1600212484821-242c51cfb4e3',
]

export const DEMO_VIDEO_URL =
  'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4'

export const ALPINE_VIDEO_ID = 'vid-alpine-residence'
export const ALPINE_DURATION = 278

export const DUBAI_DROPBOX_VIDEO_ID = 'vid-dubai-marina-tour'
const DUBAI_DURATION = 192

export const CATEGORIES = [
  'Architecture & Interiors',
  'Travel & Landscapes',
  'People & Portraits',
  'Client Projects',
  'Interviews',
  'Events',
  'Social Content',
  'Behind the Scenes',
  'Property Tours',
  'Drone Footage',
  'Documents & Screenshots',
] as const

export const COLLECTIONS: Collection[] = [
  { id: 'col-swiss-architecture', name: 'Swiss Architecture', description: 'Alpine residences and contemporary Swiss builds.', type: 'ai', coverAssetIds: [], sourceIds: ['google_drive', 'dropbox'], updatedAt: '2026-11-20' },
  { id: 'col-luxury-interiors', name: 'Luxury Property Interiors', description: 'Editorial interior studies from client campaigns.', type: 'manual', coverAssetIds: [], sourceIds: ['google_drive'], updatedAt: '2026-11-18' },
  { id: 'col-interviews', name: 'Interviews & Testimonials', description: 'Talking-head and testimonial footage.', type: 'ai', coverAssetIds: [], sourceIds: ['vimeo', 'google_drive'], updatedAt: '2026-11-15' },
  { id: 'col-social', name: 'Social Media Assets', description: 'Vertical and square crops for publishing.', type: 'smart', coverAssetIds: [], sourceIds: ['dropbox'], updatedAt: '2026-11-22', rule: 'Tag contains social' },
  { id: 'col-summer-travel', name: 'Summer Travel', description: 'Landscape and travel editorial from last summer.', type: 'ai', coverAssetIds: [], sourceIds: ['google_drive', 'dropbox'], updatedAt: '2026-10-02' },
  { id: 'col-commercial', name: 'Commercial Projects', description: 'Paid client deliverables across media types.', type: 'manual', coverAssetIds: [], sourceIds: ['google_drive', 'vimeo'], updatedAt: '2026-11-01' },
  { id: 'col-drone', name: 'Drone Footage', description: 'Aerial establishing shots and property flyovers.', type: 'smart', coverAssetIds: [], sourceIds: ['vimeo'], updatedAt: '2026-09-14', rule: 'Tag contains drone' },
  { id: 'col-bts', name: 'Behind the Scenes', description: 'On-set documentation and production stills.', type: 'manual', coverAssetIds: [], sourceIds: ['dropbox'], updatedAt: '2026-08-30' },
]

const PROJECTS = ['Zurich Residential', 'Maison Alps', 'Casa Nord', 'Studio Reel', 'Brand Film Q4', 'Property Series']
const LOCATIONS = ['Zürich', 'Zermatt', 'Lucerne', 'Geneva', 'Interlaken', 'Lisbon', 'Milan']
const SOURCES: MediaSource[] = ['google_drive', 'dropbox', 'vimeo']

function seededRandom(seed: number) {
  let s = seed
  return () => {
    s = (s * 1664525 + 1013904223) % 4294967296
    return s / 4294967296
  }
}

export function imageUrl(unsplashId: string, w = 400): string {
  return `https://images.unsplash.com/${unsplashId}?auto=format&fit=crop&w=${w}&q=80`
}

function buildAlpineVideo(): MediaAsset {
  const scenes = [
    { id: 's1', startSec: 0, endSec: 24, title: 'Aerial exterior establishing shot', description: 'Drone approach over alpine ridge and residence roofline.', subjects: ['mountains', 'architecture'], tags: ['drone', 'exterior'] },
    { id: 's2', startSec: 24, endSec: 52, title: 'Entrance and architectural details', description: 'Stone facade, glass entrance, and façade rhythm.', subjects: ['facade', 'entrance'], tags: ['architecture'] },
    { id: 's3', startSec: 52, endSec: 98, title: 'Living room with panoramic mountain views', description: 'Floor-to-ceiling glazing and seating vignette.', subjects: ['interior', 'mountains'], tags: ['interior', 'views'] },
    { id: 's4', startSec: 98, endSec: 134, title: 'Modern kitchen and dining area', description: 'Minimal kitchen island and dining table composition.', subjects: ['kitchen', 'dining'], tags: ['interior'] },
    { id: 's5', startSec: 134, endSec: 185, title: 'Outdoor terrace and infinity pool', description: 'Pool deck with mountain backdrop and loungers.', subjects: ['pool', 'terrace'], tags: ['pool', 'exterior'] },
    { id: 's6', startSec: 185, endSec: 278, title: 'Sunset drone footage', description: 'Golden-hour orbit and pull-back from property.', subjects: ['drone', 'sunset'], tags: ['drone', 'golden hour'] },
  ]
  const transcript: MediaAsset['transcript'] = [
    { id: 't1', startSec: 0, endSec: 18, speaker: 'Narrator', text: 'Welcome to Alpine Residence, a contemporary home set against the Swiss peaks.' },
    { id: 't2', startSec: 18, endSec: 45, speaker: 'Narrator', text: 'The entrance pairs local stone with expansive glass, framing the valley beyond.' },
    { id: 't3', startSec: 45, endSec: 90, speaker: 'Narrator', text: 'Inside, the living space opens to panoramic mountain views.' },
    { id: 't4', startSec: 90, endSec: 130, speaker: 'Narrator', text: 'The kitchen and dining area continue the calm, material palette.' },
    { id: 't5', startSec: 130, endSec: 175, speaker: 'Narrator', text: 'Outside, the infinity pool merges with the horizon—a signature moment for property tours.' },
    { id: 't6', startSec: 175, endSec: 220, speaker: 'Narrator', text: 'At sunset, aerial footage reveals the full scale of the site and surrounding landscape.' },
    { id: 't7', startSec: 220, endSec: 278, speaker: 'Narrator', text: 'A cinematic close to a residence designed for alpine light.' },
  ]
  return {
    id: ALPINE_VIDEO_ID,
    fileName: 'Alpine Residence — Property Tour.mp4',
    mediaType: 'video',
    thumbnail: imageUrl('photo-1600585154340-be6161a56a0c', 640),
    previewUrl: DEMO_VIDEO_URL,
    downloadUrl: DEMO_VIDEO_URL,
    source: 'vimeo',
    folderPath: 'Client Projects / Switzerland / Final Videos',
    captureDate: '2026-10-12T09:30:00Z',
    uploadDate: '2026-10-18T14:22:00Z',
    width: 3840,
    height: 2160,
    fileSizeMb: 842,
    durationSec: ALPINE_DURATION,
    aiDescription:
      'A cinematic walkthrough of a contemporary alpine residence, featuring panoramic mountain views, modern interiors, an outdoor swimming pool and aerial exterior footage.',
    tags: ['property', 'pool', 'drone', 'switzerland', 'interior', 'architecture', 'tour'],
    collectionIds: ['col-swiss-architecture', 'col-commercial', 'col-drone'],
    favorite: true,
    indexed: true,
    scenes,
    transcript,
    similarIds: [],
    project: 'Zurich Residential',
    location: 'Zermatt',
    category: 'Property Tours',
  }
}

function buildDubaiSet(): MediaAsset[] {
  const dubaiTranscript: MediaAsset['transcript'] = [
    { id: 'd1', startSec: 0, endSec: 22, speaker: 'Host', text: 'Dubai Marina at golden hour — this walkthrough covers the waterfront towers and boardwalk.' },
    { id: 'd2', startSec: 22, endSec: 48, speaker: 'Host', text: 'From Dropbox client delivery: aerials of the Palm and downtown skyline for the travel campaign.' },
    { id: 'd3', startSec: 48, endSec: 90, speaker: 'Host', text: 'Interview bites on property investment in Dubai, filmed on the terrace.' },
    { id: 'd4', startSec: 90, endSec: 140, speaker: 'Host', text: 'Night laps around Burj Khalifa district — B-roll for social and long-form edits.' },
    { id: 'd5', startSec: 140, endSec: DUBAI_DURATION, speaker: 'Host', text: 'Closing montage with marina reflections and desert heat haze on the horizon.' },
  ]
  const shared = {
    location: 'Dubai',
    project: 'Gulf Travel Series',
    tags: ['dubai', 'travel', 'uae', 'skyline'],
    collectionIds: ['col-summer-travel'] as string[],
    indexed: true,
    similarIds: [] as string[],
  }
  return [
    {
      id: DUBAI_DROPBOX_VIDEO_ID,
      fileName: 'Dubai Marina — Waterfront Tour.mp4',
      mediaType: 'video',
      thumbnail: imageUrl('photo-1512453979798-5ea266f8880c', 640),
      previewUrl: DEMO_VIDEO_URL,
      downloadUrl: DEMO_VIDEO_URL,
      source: 'dropbox',
      folderPath: 'Travel / Dubai / Final Videos',
      captureDate: '2026-03-08T17:00:00Z',
      uploadDate: '2026-03-12T11:05:00Z',
      width: 3840,
      height: 2160,
      fileSizeMb: 612,
      durationSec: DUBAI_DURATION,
      aiDescription:
        'Dubai video tour along the marina, waterfront towers, palm aerials, and downtown skyline at sunset — travel campaign footage from the UAE.',
      tags: [...shared.tags, 'video', 'marina', 'property'],
      collectionIds: shared.collectionIds,
      favorite: true,
      indexed: true,
      transcript: dubaiTranscript,
      scenes: [
        { id: 'ds1', startSec: 0, endSec: 48, title: 'Marina boardwalk', description: 'Walking shots along Dubai Marina promenade.', subjects: ['marina', 'architecture'], tags: ['exterior'] },
        { id: 'ds2', startSec: 48, endSec: 120, title: 'Skyline and terrace', description: 'Terrace interview with Burj Khalifa in frame.', subjects: ['skyline', 'interview'], tags: ['dubai'] },
      ],
      similarIds: [],
      project: shared.project,
      location: shared.location,
      category: 'Travel & Landscapes',
    },
    {
      id: 'vid-dubai-drive-drone',
      fileName: 'Dubai Downtown — Drone Orbit.mp4',
      mediaType: 'video',
      thumbnail: imageUrl('photo-1518684079-3c830dcef090', 640),
      previewUrl: DEMO_VIDEO_URL,
      downloadUrl: DEMO_VIDEO_URL,
      source: 'google_drive',
      folderPath: 'Travel / Dubai / Final Videos',
      captureDate: '2026-03-09T06:30:00Z',
      uploadDate: '2026-03-14T09:18:00Z',
      width: 3840,
      height: 2160,
      fileSizeMb: 488,
      durationSec: 124,
      aiDescription: 'Dubai drone video orbiting downtown and the fountain district — Google Drive export for editors.',
      tags: [...shared.tags, 'video', 'drone'],
      collectionIds: shared.collectionIds,
      favorite: false,
      indexed: true,
      similarIds: [],
      project: shared.project,
      location: shared.location,
      category: 'Drone Footage',
    },
    {
      id: 'vid-dubai-vimeo-reel',
      fileName: 'Dubai Nights — Social Reel.mp4',
      mediaType: 'video',
      thumbnail: imageUrl('photo-1511818966892-d7d671e672a2', 640),
      previewUrl: DEMO_VIDEO_URL,
      downloadUrl: DEMO_VIDEO_URL,
      source: 'vimeo',
      folderPath: 'Client Campaigns / Dubai / Deliverables',
      captureDate: '2026-02-20T20:15:00Z',
      uploadDate: '2026-02-22T16:40:00Z',
      width: 1080,
      height: 1920,
      fileSizeMb: 186,
      durationSec: 58,
      aiDescription: 'Vertical Dubai night video with neon skyline cuts for Vimeo publishing.',
      tags: [...shared.tags, 'video', 'social'],
      collectionIds: shared.collectionIds,
      favorite: false,
      indexed: true,
      similarIds: [],
      project: shared.project,
      location: shared.location,
      category: 'Social Content',
    },
    {
      id: 'img-dubai-dropbox-01',
      fileName: 'Dubai skyline, blue hour.jpg',
      mediaType: 'photo',
      thumbnail: imageUrl('photo-1518684079-3c830dcef090', 480),
      previewUrl: imageUrl('photo-1518684079-3c830dcef090', 1600),
      downloadUrl: imageUrl('photo-1518684079-3c830dcef090', 2000),
      source: 'dropbox',
      folderPath: 'Travel / Dubai / RAW',
      captureDate: '2026-03-08T18:22:00Z',
      uploadDate: '2026-03-10T08:00:00Z',
      width: 4032,
      height: 3024,
      fileSizeMb: 14.2,
      aiDescription: 'Dubai skyline photo at blue hour from the marina — travel still for the UAE series.',
      tags: [...shared.tags, 'photo', 'skyline'],
      collectionIds: shared.collectionIds,
      favorite: false,
      indexed: true,
      similarIds: [],
      project: shared.project,
      location: shared.location,
      category: 'Travel & Landscapes',
      unsplashId: 'photo-1518684079-3c830dcef090',
    },
    {
      id: 'img-dubai-drive-02',
      fileName: 'Desert highway — Dubai approach.jpg',
      mediaType: 'photo',
      thumbnail: imageUrl('photo-1512453979798-5ea266f8880c', 480),
      previewUrl: imageUrl('photo-1512453979798-5ea266f8880c', 1600),
      downloadUrl: imageUrl('photo-1512453979798-5ea266f8880c', 2000),
      source: 'google_drive',
      folderPath: 'Travel / Dubai / RAW',
      captureDate: '2026-03-07T14:10:00Z',
      uploadDate: '2026-03-11T12:30:00Z',
      width: 4032,
      height: 3024,
      fileSizeMb: 11.8,
      aiDescription: 'Dubai desert highway approach photo stored in Google Drive travel folder.',
      tags: [...shared.tags, 'photo', 'desert'],
      collectionIds: shared.collectionIds,
      favorite: false,
      indexed: true,
      similarIds: [],
      project: shared.project,
      location: shared.location,
      category: 'Travel & Landscapes',
      unsplashId: 'photo-1512453979798-5ea266f8880c',
    },
    {
      id: 'img-dubai-vimeo-03',
      fileName: 'Burj frame — campaign still.jpg',
      mediaType: 'photo',
      thumbnail: imageUrl('photo-1511818966892-d7d671e672a2', 480),
      previewUrl: imageUrl('photo-1511818966892-d7d671e672a2', 1600),
      downloadUrl: imageUrl('photo-1511818966892-d7d671e672a2', 2000),
      source: 'vimeo',
      folderPath: 'Client Campaigns / Dubai / Selects',
      captureDate: '2026-02-19T11:00:00Z',
      uploadDate: '2026-02-21T10:15:00Z',
      width: 3024,
      height: 4032,
      fileSizeMb: 9.4,
      aiDescription: 'Dubai Burj Khalifa framing photo pulled from the Vimeo campaign folder.',
      tags: [...shared.tags, 'photo', 'architecture'],
      collectionIds: shared.collectionIds,
      favorite: false,
      indexed: true,
      similarIds: [],
      project: shared.project,
      location: shared.location,
      category: 'Architecture & Interiors',
      unsplashId: 'photo-1511818966892-d7d671e672a2',
    },
  ]
}

export function buildMockAssets(): MediaAsset[] {
  const rand = seededRandom(24862)
  const dubaiSet = buildDubaiSet()
  const assets: MediaAsset[] = [buildAlpineVideo(), ...dubaiSet]
  const photoNames = [
    'Alpine light, 08:42','Still life no. 04','Casa Alta — study 2','Field notes, June','Open house, take 03',
    'Sunday in the hills','Soft morning, Lisbon','The long way home','Between two places','Zürich facade',
    'Kitchen vignette 12','Portrait — Elena','Event coverage 044','Drone orbit B','Social crop 9:16',
  ]

  for (let i = 0; i < 299; i++) {
    const isVideo = i % 11 === 0 && i > 0
    const photoId = PHOTOS[i % PHOTOS.length]
    const source = SOURCES[Math.floor(rand() * SOURCES.length)]
    const category = CATEGORIES[Math.floor(rand() * CATEGORIES.length)]
    const collectionIds = COLLECTIONS.filter(() => rand() > 0.72).map((c) => c.id).slice(0, 2)
    const capture = new Date(2024 + Math.floor(rand() * 2), Math.floor(rand() * 12), 1 + Math.floor(rand() * 28))
    const upload = new Date(capture.getTime() + rand() * 90 * 86400000)
    const id = isVideo ? `vid-${String(i).padStart(4, '0')}` : `img-${String(i).padStart(4, '0')}`
    const project = PROJECTS[Math.floor(rand() * PROJECTS.length)]
    const location = LOCATIONS[Math.floor(rand() * LOCATIONS.length)]

    assets.push({
      id,
      fileName: isVideo
        ? `${project} — reel ${String(i % 20).padStart(2, '0')}.mp4`
        : `${photoNames[i % photoNames.length]}.jpg`,
      mediaType: isVideo ? 'video' : 'photo',
      thumbnail: imageUrl(photoId, 480),
      previewUrl: isVideo ? DEMO_VIDEO_URL : imageUrl(photoId, 1600),
      downloadUrl: isVideo ? DEMO_VIDEO_URL : imageUrl(photoId, 2000),
      source,
      folderPath: `${project} / ${isVideo ? 'Final Videos' : 'RAW'}`,
      captureDate: capture.toISOString(),
      uploadDate: upload.toISOString(),
      width: isVideo ? 3840 : 4032,
      height: isVideo ? 2160 : 3024,
      fileSizeMb: isVideo ? 120 + rand() * 600 : 8 + rand() * 45,
      durationSec: isVideo ? 45 + Math.floor(rand() * 240) : undefined,
      aiDescription: `${category.toLowerCase()} study from ${location}, captured for ${project}.`,
      tags: [category.split(' ')[0].toLowerCase(), location.toLowerCase(), isVideo ? 'video' : 'photo'],
      collectionIds,
      favorite: rand() > 0.92,
      indexed: rand() > 0.04,
      similarIds: [],
      project,
      location,
      category,
      unsplashId: photoId,
      duplicateGroupId: rand() > 0.97 ? `dup-${Math.floor(i / 3)}` : undefined,
    })
  }

  assets.forEach((a, idx) => {
    const neighbors = assets.filter((_, j) => j !== idx && a.category === assets[j].category).slice(0, 4).map((x) => x.id)
    a.similarIds = neighbors
  })

  COLLECTIONS.forEach((col) => {
    const members = assets.filter((a) => a.collectionIds.includes(col.id)).slice(0, 4).map((a) => a.id)
    col.coverAssetIds = members.length ? members : assets.slice(0, 4).map((a) => a.id)
  })

  buildAlpineVideo().similarIds = assets.filter((a) => a.tags.includes('pool') || a.category === 'Property Tours').slice(0, 6).map((a) => a.id)
  assets[0] = buildAlpineVideo()

  return assets
}

export const MOCK_ASSETS = buildMockAssets()

export const STATS = {
  total: 24862,
  photos: 18429,
  videos: 6433,
  collections: 284,
  sources: 3,
  indexedPercent: 96,
}

export const DUPLICATE_GROUPS: DuplicateGroup[] = [
  { id: 'dup-1', kind: 'exact', assetIds: ['img-0012', 'img-0013'], suggestedBestId: 'img-0012', similarity: 100 },
  { id: 'dup-2', kind: 'visual', assetIds: ['img-0044', 'img-0088', 'img-0120'], suggestedBestId: 'img-0044', similarity: 94 },
  { id: 'dup-3', kind: 'video', assetIds: ['vid-0022', 'vid-0066'], suggestedBestId: 'vid-0022', similarity: 87 },
  { id: 'dup-4', kind: 'version', assetIds: ['img-0200', 'img-0201'], suggestedBestId: 'img-0201', similarity: 91 },
]

export const RECENT_SEARCHES = [
  'Modern apartments overlooking the mountains',
  'Videos showing swimming pools',
  'Photos taken in Switzerland last summer',
  'Drone footage of residential properties',
  'Interviews with a person wearing a black shirt',
]

export const SUGGESTED_SEARCHES = [
  'Dubai video',
  'Sunset footage suitable for Instagram',
  'Videos containing swimming pools',
  'Photos from our Zurich project',
  'Videos where someone discusses pricing',
]

export const POOL_MOMENTS: VideoMoment[] = [
  { startSec: 42, endSec: 68, label: 'Outdoor infinity pool with mountain views.' },
  { startSec: 135, endSec: 154, label: 'Close-up of the pool and surrounding terrace.' },
  { startSec: 186, endSec: 202, label: 'Aerial view of the property and swimming pool.' },
]

export function getAsset(id: string): MediaAsset | undefined {
  return MOCK_ASSETS.find((a) => a.id === id)
}