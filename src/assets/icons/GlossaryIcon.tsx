import { useId } from "react"
import type { IconProps } from "./types"

/** Glossary: a closed blue book with white page edges, a gold label and a bookmark ribbon. */
export function GlossaryIcon({ size = 32, className }: IconProps) {
  const id = useId()
  const detail = size >= 32
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" className={className} aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id={`${id}c`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#6FA8FF" />
          <stop offset="0.45" stopColor="#2A64DA" />
          <stop offset="1" stopColor="#123C9C" />
        </linearGradient>
        <linearGradient id={`${id}s`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#0E2F80" />
          <stop offset="1" stopColor="#1C4DB8" />
        </linearGradient>
      </defs>
      {/* Pages, seen from the bottom edge */}
      <path d="M12 41 H39 V44.5 H12 Z" fill="#F4F6FA" stroke="#7D838D" strokeWidth="1" />
      {detail && <path d="M14 42.4 H38 M14 43.5 H38" stroke="#C9CED8" strokeWidth="0.6" />}
      {/* Cover and spine */}
      <path d="M12 3.5 H39 V41 H12 Z" fill={`url(#${id}c)`} stroke="#0B2A6E" strokeWidth="1.2" strokeLinejoin="round" />
      <path
        d="M8 4.5 C8 3.9 8.5 3.5 9 3.5 H13 V44.5 H9 C8.5 44.5 8 44.1 8 43.5 Z"
        fill={`url(#${id}s)`}
        stroke="#0B2A6E"
        strokeWidth="1.2"
      />
      {/* Gloss from the top-left */}
      <path d="M14 5.5 H33 C26 8 19 13 14 21 Z" fill="#FFFFFF" opacity="0.28" />
      {/* Gold title label */}
      <rect x="17" y="12" width="17" height={detail ? 9 : 7} rx="1.2" fill="#F5C542" stroke="#9A6A08" strokeWidth="1" />
      {detail && (
        <text
          x="25.5"
          y="19.3"
          textAnchor="middle"
          fontFamily="Tahoma, Verdana, sans-serif"
          fontWeight="700"
          fontSize="7"
          fill="#5A3B00"
        >
          A–Z
        </text>
      )}
      {/* Bookmark ribbon */}
      <path d="M33 41 V47 L35 45.3 L37 47 V41 Z" fill="#E0482B" stroke="#9E2A14" strokeWidth="0.8" />
    </svg>
  )
}
