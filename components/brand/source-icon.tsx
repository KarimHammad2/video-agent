import type { MediaSource } from '@/lib/types'
import { cn } from '@/lib/utils'

const sizeDefault = 18

export function SourceIcon({
  source,
  size = sizeDefault,
  className,
  title,
}: {
  source: MediaSource
  size?: number
  className?: string
  title?: string
}) {
  const label = title ?? source
  if (source === 'google_drive') {
    const driveH = Math.round((size * 78) / 87.3)
    return (
      <svg
        className={cn('source-icon', 'source-icon--drive', className)}
        width={size}
        height={driveH}
        viewBox="0 0 87.3 78"
        role="img"
        aria-label={label}
      >
        <title>{label}</title>
        <path
          d="m6.6 66.85 3.85 6.65c.8 1.4 1.95 2.5 3.3 3.3l13.75-23.8h-27.5c0 1.55.4 3.1 1.2 4.5z"
          fill="#0066da"
        />
        <path
          d="m43.65 25-13.75-23.8c-1.35.8-2.5 1.9-3.3 3.3l-25.4 44a9.06 9.06 0 0 0 -1.2 4.5h27.5z"
          fill="#00ac47"
        />
        <path
          d="m73.55 76.8c1.35-.8 2.5-1.9 3.3-3.3l1.6-2.75 7.65-13.25c.8-1.4 1.2-2.95 1.2-4.5h-27.502l5.852 11.5z"
          fill="#ea4335"
        />
        <path
          d="m43.65 25 13.75-23.8c-1.35-.8-2.9-1.2-4.5-1.2h-18.5c-1.6 0-3.15.45-4.5 1.2z"
          fill="#00832d"
        />
        <path
          d="m59.8 53h-32.3l-13.75 23.8c1.35.8 2.9 1.2 4.5 1.2h50.8c1.6 0 3.15-.45 4.5-1.2z"
          fill="#2684fc"
        />
        <path
          d="m73.4 26.5-12.7-22c-.8-1.4-1.95-2.5-3.3-3.3l-13.75 23.8 16.15 28h27.45c0-1.55-.4-3.1-1.2-4.5z"
          fill="#ffba00"
        />
      </svg>
    )
  }
  if (source === 'dropbox') {
    return (
      <svg
        className={cn('source-icon', className)}
        width={size}
        height={size}
        viewBox="0 0 24 24"
        role="img"
        aria-label={label}
      >
        <title>{label}</title>
        <path
          fill="#0061FF"
          d="M6 2.807 0 6.629l6 3.822 6.001-3.822L6 2.807zm12 0-6 3.822 6 3.822 6-3.822-6-3.822zM0 14.274l6 3.822 6.001-3.822L6 10.452 0 14.274zm12 0 6 3.822 6-3.822-6-3.822-6 3.822zM6 19.371l6.001 3.822L18 19.371l-6-3.822-6 3.822z"
        />
      </svg>
    )
  }
  return (
    <svg
      className={cn('source-icon', className)}
      width={size}
      height={size}
      viewBox="0 0 24 24"
      role="img"
      aria-label={label}
    >
      <title>{label}</title>
      <path
        fill="#1AB7EA"
        d="M23.977 6.416c-.105 2.338-1.739 5.543-4.894 9.609-3.268 4.247-6.026 6.37-8.29 6.37-1.409 0-2.601-1.294-3.573-3.881L5.873 7.799C5.132 5.386 4.069 4.179 2.673 4.179c-.192 0-.839.178-1.937.534L0 3.386c1.226-1.109 2.44-2.345 3.639-3.708C5.113.447 6.556.026 8.246 0c2.097 0 3.684 1.259 4.763 3.778 1.294 2.818 2.166 4.597 2.616 5.336.72-1.479 1.501-3.077 2.347-4.794 1.042-2.001 1.623-3.003 1.743-3.003.154 0 .699.255 1.634.766.964.519 1.447 1.237 1.447 2.153z"
      />
    </svg>
  )
}