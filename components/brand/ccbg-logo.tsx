import { cn } from '@/lib/utils'

const TEAL = '#1eb8b5'
const MAGENTA = '#d92d7d'
const YELLOW = '#f5b633'

type LogoProps = {
  className?: string
  variant?: 'full' | 'mark'
}

/** Vector logo — tight viewBox so text and bars stay grouped (no stretch gap). */
export function CcbgLogo({ className, variant = 'full' }: LogoProps) {
  if (variant === 'mark') {
    return (
      <svg
        className={cn('ccbg-logo-mark', className)}
        viewBox="0 0 32 40"
        role="img"
        aria-label="Child Care Business Growth"
        xmlns="http://www.w3.org/2000/svg"
      >
        <rect x="4" y="24" width="7" height="14" rx="3.5" fill={TEAL} />
        <rect x="12.5" y="14" width="7" height="24" rx="3.5" fill={YELLOW} />
        <rect x="21" y="4" width="7" height="34" rx="3.5" fill={MAGENTA} />
      </svg>
    )
  }

  const barW = 11
  const barGap = 5
  const barsX = 108
  const yBase = 66

  return (
    <svg
      className={cn('ccbg-logo-svg', className)}
      viewBox="0 0 152 68"
      width="152"
      height="68"
      role="img"
      aria-label="Child Care Business Growth"
      xmlns="http://www.w3.org/2000/svg"
    >
      <text
        x="0"
        y="20"
        fontFamily="var(--font-brand), 'Plus Jakarta Sans', system-ui, sans-serif"
        fontSize="17.5"
        fontWeight="800"
        fill={TEAL}
        letterSpacing="-0.03em"
      >
        Child Care
      </text>
      <text
        x="0"
        y="40"
        fontFamily="var(--font-brand), 'Plus Jakarta Sans', system-ui, sans-serif"
        fontSize="17.5"
        fontWeight="800"
        fill={MAGENTA}
        letterSpacing="-0.03em"
      >
        Business
      </text>
      <text
        x="0"
        y="60"
        fontFamily="var(--font-brand), 'Plus Jakarta Sans', system-ui, sans-serif"
        fontSize="17.5"
        fontWeight="800"
        fill={YELLOW}
        letterSpacing="-0.03em"
      >
        Growth
      </text>
      <rect x={barsX} y={yBase - 20} width={barW} height={20} rx={barW / 2} fill={TEAL} />
      <rect x={barsX + barW + barGap} y={yBase - 36} width={barW} height={36} rx={barW / 2} fill={YELLOW} />
      <rect x={barsX + (barW + barGap) * 2} y={8} width={barW} height={yBase - 8} rx={barW / 2} fill={MAGENTA} />
    </svg>
  )
}