import { useId } from "react"

interface BrandMarkProps {
  /** Rendered width and height in px. */
  size?: number
  /** Accessible name. Omit when the mark sits next to the wordmark (decorative). */
  title?: string
  className?: string
}

/**
 * Placeholder brand mark: a glossy blue rounded square with a white "S".
 * The final logo replaces this file only; never inline the mark elsewhere.
 */
export function BrandMark({ size = 64, title, className }: BrandMarkProps) {
  const id = useId()
  const body = `${id}-body`
  const gloss = `${id}-gloss`
  const shade = `${id}-shade`

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      className={className}
      role={title ? "img" : undefined}
      aria-label={title}
      aria-hidden={title ? undefined : true}
      focusable="false"
    >
      <defs>
        {/* Light from the top left. */}
        <linearGradient id={body} x1="0.2" y1="0" x2="0.8" y2="1">
          <stop offset="0" stopColor="#6BB4FF" />
          <stop offset="0.45" stopColor="#1F6FE8" />
          <stop offset="1" stopColor="#0A3FA8" />
        </linearGradient>
        <linearGradient id={gloss} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#FFFFFF" stopOpacity="0.75" />
          <stop offset="1" stopColor="#FFFFFF" stopOpacity="0.05" />
        </linearGradient>
        <filter id={shade} x="-20%" y="-20%" width="140%" height="140%">
          <feDropShadow dx="0.8" dy="1.2" stdDeviation="0.8" floodColor="#001E66" floodOpacity="0.6" />
        </filter>
      </defs>
      <rect x="3" y="3" width="58" height="58" rx="14" fill={`url(#${body})`} />
      <rect x="3.5" y="3.5" width="57" height="57" rx="13.5" fill="none" stroke="#FFFFFF" strokeOpacity="0.45" />
      <text
        x="32"
        y="46"
        textAnchor="middle"
        fontFamily="var(--font-wordmark)"
        fontWeight="900"
        fontStyle="italic"
        fontSize="40"
        fill="#FFFFFF"
        filter={`url(#${shade})`}
      >
        S
      </text>
      <path d="M8 17 Q8 8 17 8 H47 Q56 8 56 17 V24 Q32 34 8 26 Z" fill={`url(#${gloss})`} />
    </svg>
  )
}
