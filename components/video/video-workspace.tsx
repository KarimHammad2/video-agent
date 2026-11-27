'use client'

import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import {
  Copy,
  Download,
  ExternalLink,
  Heart,
  Maximize,
  Pause,
  Play,
  Share2,
  Volume2,
  VolumeX,
} from 'lucide-react'
import { useArchive } from '@/lib/archive-context'
import { formatBytes, formatDate, formatDuration, formatDurationLong } from '@/lib/format'
import type { MediaAsset } from '@/lib/types'
import { SOURCE_LABEL } from '@/lib/types'
import { formatMomentRange } from '@/lib/search'

type Tab = 'overview' | 'scenes' | 'transcript' | 'visual' | 'file'

export function VideoWorkspace({
  asset,
  initialTime = 0,
  highlightRange,
}: {
  asset: MediaAsset
  initialTime?: number
  highlightRange?: { start: number; end: number }
}) {
  const { toggleFavorite, favorites } = useArchive()
  const videoRef = useRef<HTMLVideoElement>(null)
  const [playing, setPlaying] = useState(false)
  const [time, setTime] = useState(initialTime)
  const [duration, setDuration] = useState(asset.durationSec ?? 0)
  const [rate, setRate] = useState(1)
  const [muted, setMuted] = useState(false)
  const [tab, setTab] = useState<Tab>('overview')
  const [transcriptQuery, setTranscriptQuery] = useState('')
  const [range, setRange] = useState(highlightRange ?? { start: 0, end: Math.min(30, asset.durationSec ?? 30) })
  const [clipOpen, setClipOpen] = useState(false)
  const [clipProgress, setClipProgress] = useState(0)

  useEffect(() => {
    const v = videoRef.current
    if (!v) return
    v.currentTime = initialTime
    setTime(initialTime)
  }, [initialTime, asset.id])

  const seek = useCallback((sec: number) => {
    const v = videoRef.current
    if (!v) return
    v.currentTime = sec
    setTime(sec)
    void v.play()
    setPlaying(true)
  }, [])

  const onTimeUpdate = () => {
    const v = videoRef.current
    if (v) setTime(v.currentTime)
  }

  const togglePlay = async () => {
    const v = videoRef.current
    if (!v) return
    if (v.paused) {
      await v.play()
      setPlaying(true)
    } else {
      v.pause()
      setPlaying(false)
    }
  }

  const transcript = asset.transcript ?? []
  const activeTranscriptId = transcript.find((t) => time >= t.startSec && time < t.endSec)?.id

  const filteredTranscript = useMemo(() => {
    if (!transcriptQuery) return transcript
    const q = transcriptQuery.toLowerCase()
    return transcript.filter((t) => t.text.toLowerCase().includes(q))
  }, [transcript, transcriptQuery])

  const scenes = asset.scenes ?? []

  const download = () => {
    const a = document.createElement('a')
    a.href = asset.downloadUrl
    a.download = asset.fileName
    a.click()
  }

  const simulateClipExport = () => {
    setClipOpen(true)
    setClipProgress(0)
    const start = Date.now()
    const tick = () => {
      const p = Math.min(100, ((Date.now() - start) / 2200) * 100)
      setClipProgress(p)
      if (p < 100) requestAnimationFrame(tick)
    }
    tick()
  }

  return (
    <div className="video-workspace">
      <header className="detail-header">
        <VideoBreadcrumb fileName={asset.fileName} />
        <div className="detail-actions">
          <button type="button" onClick={download}>
            <Download size={15} /> Download
          </button>
          <button type="button">
            <ExternalLink size={15} /> Open original
          </button>
          <button type="button" onClick={() => toggleFavorite(asset.id)}>
            <Heart size={15} className={favorites.has(asset.id) ? 'filled' : ''} /> Favorite
          </button>
          <button type="button">
            <Share2 size={15} /> Share
          </button>
        </div>
      </header>
      <div className="video-layout">
        <div className="video-main">
          <div className="player-shell">
            <video
              ref={videoRef}
              src={asset.previewUrl}
              poster={asset.thumbnail}
              onTimeUpdate={onTimeUpdate}
              onLoadedMetadata={() => setDuration(videoRef.current?.duration ?? asset.durationSec ?? 0)}
              onClick={togglePlay}
              playsInline
            />
            <VideoPlayerControls
              playing={playing}
              togglePlay={togglePlay}
              time={time}
              duration={duration}
              rate={rate}
              setRate={setRate}
              muted={muted}
              setMuted={setMuted}
              videoRef={videoRef}
            />
          </div>
          <FilmstripTimeline
            asset={asset}
            time={time}
            duration={duration}
            scenes={scenes}
            highlightRange={highlightRange ?? range}
            onSeek={seek}
            range={range}
            setRange={setRange}
            onExportClip={simulateClipExport}
          />
        </div>
        <aside className="intel-panel">
          <div className="intel-tabs">
            {(['overview', 'scenes', 'transcript', 'visual', 'file'] as Tab[]).map((t) => (
              <button key={t} type="button" className={tab === t ? 'active' : ''} onClick={() => setTab(t)}>
                {t.charAt(0).toUpperCase() + t.slice(1)}
              </button>
            ))}
          </div>
          <div className="intel-body">
            {tab === 'overview' && (
              <div>
                <p className="intel-lead">{asset.aiDescription}</p>
                <ul className="meta-list">
                  <li>
                    <span>Source</span>
                    <strong>{SOURCE_LABEL[asset.source]}</strong>
                  </li>
                  <li>
                    <span>Duration</span>
                    <strong>{formatDurationLong(asset.durationSec ?? 0)}</strong>
                  </li>
                  <li>
                    <span>Resolution</span>
                    <strong>
                      {asset.width} × {asset.height}
                    </strong>
                  </li>
                </ul>
              </div>
            )}
            {tab === 'scenes' && (
              <div className="scene-list">
                {scenes.map((scene) => (
                  <button
                    key={scene.id}
                    type="button"
                    className={`scene-card ${time >= scene.startSec && time < scene.endSec ? 'active' : ''}`}
                    onClick={() => seek(scene.startSec)}
                  >
                    <strong>
                      {formatMomentRange(scene.startSec, scene.endSec)} — {scene.title}
                    </strong>
                    <p>{scene.description}</p>
                    <small>{scene.tags.join(' · ')}</small>
                  </button>
                ))}
              </div>
            )}
            {tab === 'transcript' && (
              <div>
                <input
                  className="transcript-search"
                  placeholder="Search transcript"
                  value={transcriptQuery}
                  onChange={(e) => setTranscriptQuery(e.target.value)}
                />
                <div className="transcript-list">
                  {filteredTranscript.map((seg) => (
                    <button
                      key={seg.id}
                      type="button"
                      className={`transcript-line ${activeTranscriptId === seg.id ? 'active' : ''}`}
                      onClick={() => seek(seg.startSec)}
                    >
                      <span>{formatDuration(seg.startSec)}</span>
                      <div>
                        <small>{seg.speaker}</small>
                        <p
                          dangerouslySetInnerHTML={{
                            __html: transcriptQuery
                              ? seg.text.replace(new RegExp(`(${transcriptQuery})`, 'gi'), '<mark>$1</mark>')
                              : seg.text,
                          }}
                        />
                      </div>
                    </button>
                  ))}
                </div>
                <button type="button" className="quiet-button" onClick={() => navigator.clipboard.writeText(transcript.map((t) => t.text).join('\n'))}>
                  <Copy size={14} /> Copy transcript
                </button>
              </div>
            )}
            {tab === 'visual' && (
              <ul className="tag-cloud">
                {asset.tags.map((t) => (
                  <li key={t}>{t}</li>
                ))}
                <li>establishing shot</li>
                <li>interior</li>
                <li>golden hour</li>
              </ul>
            )}
            {tab === 'file' && (
              <ul className="meta-list">
                <li>
                  <span>Format</span>
                  <strong>MP4</strong>
                </li>
                <li>
                  <span>Size</span>
                  <strong>{formatBytes(asset.fileSizeMb)}</strong>
                </li>
                <li>
                  <span>Folder</span>
                  <strong>{asset.folderPath}</strong>
                </li>
                <li>
                  <span>Created</span>
                  <strong>{formatDate(asset.uploadDate)}</strong>
                </li>
                <li>
                  <span>Indexed</span>
                  <strong>{asset.indexed ? 'Complete' : 'Pending'}</strong>
                </li>
              </ul>
            )}
          </div>
        </aside>
      </div>
      {clipOpen && (
        <div className="collection-overlay" onClick={() => setClipOpen(false)}>
          <div className="clip-dialog" onClick={(e) => e.stopPropagation()}>
            <h3>Download clip (simulated)</h3>
            <p>Prototype export — no file is written to cloud storage.</p>
            <ul className="meta-list">
              <li>
                <span>Start</span>
                <strong>{formatDuration(range.start)}</strong>
              </li>
              <li>
                <span>End</span>
                <strong>{formatDuration(range.end)}</strong>
              </li>
              <li>
                <span>Duration</span>
                <strong>{formatDuration(range.end - range.start)}</strong>
              </li>
              <li>
                <span>Format</span>
                <strong>MP4 · H.264</strong>
              </li>
            </ul>
            <div className="meter-track">
              <i style={{ width: `${clipProgress}%` }} />
            </div>
            <small>{clipProgress >= 100 ? 'Export simulation complete' : 'Preparing clip…'}</small>
          </div>
        </div>
      )}
    </div>
  )
}

function VideoBreadcrumb({ fileName }: { fileName: string }) {
  return (
    <div>
      <div className="eyebrow">
        <span className="eyebrow-line" /> VIDEO
      </div>
      <h1>{fileName}</h1>
    </div>
  )
}

function VideoPlayerControls({
  playing,
  togglePlay,
  time,
  duration,
  rate,
  setRate,
  muted,
  setMuted,
  videoRef,
}: {
  playing: boolean
  togglePlay: () => void
  time: number
  duration: number
  rate: number
  setRate: (r: number) => void
  muted: boolean
  setMuted: (m: boolean) => void
  videoRef: React.RefObject<HTMLVideoElement | null>
}) {
  return (
    <div className="player-controls">
      <button type="button" onClick={togglePlay} aria-label={playing ? 'Pause' : 'Play'}>
        {playing ? <Pause size={16} /> : <Play size={16} fill="currentColor" />}
      </button>
      <span>
        {formatDuration(time)} / {formatDuration(duration)}
      </span>
      <input
        type="range"
        min={0}
        max={duration || 1}
        step={0.1}
        value={time}
        onChange={(e) => {
          const v = videoRef.current
          const next = +e.target.value
          if (v) v.currentTime = next
        }}
        aria-label="Seek"
      />
      <select value={rate} onChange={(e) => { setRate(+e.target.value); if (videoRef.current) videoRef.current.playbackRate = +e.target.value }} aria-label="Playback speed">
        {[0.5, 1, 1.25, 1.5, 2].map((r) => (
          <option key={r} value={r}>
            {r}×
          </option>
        ))}
      </select>
      <button type="button" onClick={() => { setMuted(!muted); if (videoRef.current) videoRef.current.muted = !muted }} aria-label="Mute">
        {muted ? <VolumeX size={16} /> : <Volume2 size={16} />}
      </button>
      <button type="button" onClick={() => videoRef.current?.requestFullscreen?.()} aria-label="Fullscreen">
        <Maximize size={16} />
      </button>
    </div>
  )
}

function FilmstripTimeline({
  asset,
  time,
  duration,
  scenes,
  highlightRange,
  onSeek,
  range,
  setRange,
  onExportClip,
}: {
  asset: MediaAsset
  time: number
  duration: number
  scenes: NonNullable<MediaAsset['scenes']>
  highlightRange?: { start: number; end: number }
  onSeek: (t: number) => void
  range: { start: number; end: number }
  setRange: (r: { start: number; end: number }) => void
  onExportClip: () => void
}) {
  const trackRef = useRef<HTMLDivElement>(null)

  const onScrub = (clientX: number) => {
    const el = trackRef.current
    if (!el || !duration) return
    const rect = el.getBoundingClientRect()
    const ratio = Math.min(1, Math.max(0, (clientX - rect.left) / rect.width))
    onSeek(ratio * duration)
  }

  return (
    <div className="filmstrip">
      <div className="filmstrip-toolbar">
        <span>Timeline</span>
        <button type="button" className="quiet-button" onClick={onExportClip}>
          Download clip…
        </button>
      </div>
      <div className="filmstrip-ruler">
        {Array.from({ length: 8 }).map((_, i) => (
          <span key={i}>{formatDuration((duration / 7) * i)}</span>
        ))}
      </div>
      <div
        ref={trackRef}
        className="filmstrip-track"
        onClick={(e) => onScrub(e.clientX)}
        onKeyDown={() => {}}
        role="slider"
        aria-valuemin={0}
        aria-valuemax={duration}
        aria-valuenow={time}
        tabIndex={0}
      >
        <div className="scene-ranges">
          {scenes.map((s) => (
            <i
              key={s.id}
              style={{
                left: `${(s.startSec / duration) * 100}%`,
                width: `${((s.endSec - s.startSec) / duration) * 100}%`,
              }}
              title={s.title}
            />
          ))}
          {highlightRange && (
            <em
              className="search-highlight"
              style={{
                left: `${(highlightRange.start / duration) * 100}%`,
                width: `${((highlightRange.end - highlightRange.start) / duration) * 100}%`,
              }}
            />
          )}
        </div>
        <div className="filmstrip-thumbs">
          {scenes.map((s) => (
            <button key={s.id} type="button" onClick={() => onSeek(s.startSec)}>
              <img src={asset.thumbnail} alt="" />
            </button>
          ))}
        </div>
        <div className="playhead" style={{ left: `${(time / duration) * 100}%` }} />
      </div>
      <div className="range-selectors">
        <label>
          Range start
          <input
            type="range"
            min={0}
            max={duration}
            value={range.start}
            onChange={(e) => setRange({ ...range, start: Math.min(+e.target.value, range.end - 1) })}
          />
        </label>
        <label>
          Range end
          <input
            type="range"
            min={0}
            max={duration}
            value={range.end}
            onChange={(e) => setRange({ ...range, end: Math.max(+e.target.value, range.start + 1) })}
          />
        </label>
      </div>
    </div>
  )
}