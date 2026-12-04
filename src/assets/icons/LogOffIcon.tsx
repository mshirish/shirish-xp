import { useId } from "react"
import type { IconProps } from "./types"

/** Log Off: an amber rounded square with a white exit arrow leaving a door. */
export function LogOffIcon({ size = 24, className }: IconProps) {
  const id = useId()
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" className={className} aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id={`${id}b`} x1="0.2" y1="0" x2="0.8" y2="1">
          <stop offset="0" stopColor="#FFD879" />
          <stop offset="0.5" stopColor="#F1A21A" />
          <stop offset="1" stopColor="#C26E00" />
        </linearGradient>
      </defs>
      <rect x="1" y="1" width="22" height="22" rx="4" fill={`url(#${id}b)`} stroke="#fff" strokeWidth="1" />
      <path d="M6 5.5 H13 V18.5 H6 Z" fill="none" stroke="#fff" strokeWidth="1.6" />
      <path
        d="M11 12 H19 M16 9 L19 12 L16 15"
        fill="none"
        stroke="#fff"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}
