import { useId } from "react"
import type { IconProps } from "./types"

/** About Me: a glossy blue info badge. */
export function AboutIcon({ size = 32, className }: IconProps) {
  const id = useId()
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" className={className} aria-hidden="true" focusable="false">
      <defs>
        <radialGradient id={`${id}b`} cx="0.35" cy="0.3" r="0.8">
          <stop offset="0" stopColor="#9AD0FF" />
          <stop offset="0.5" stopColor="#2C74E2" />
          <stop offset="1" stopColor="#0A3A96" />
        </radialGradient>
        <linearGradient id={`${id}g`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#FFFFFF" stopOpacity="0.85" />
          <stop offset="1" stopColor="#FFFFFF" stopOpacity="0" />
        </linearGradient>
      </defs>
      <circle cx="24" cy="24" r="21.5" fill={`url(#${id}b)`} stroke="#08348A" strokeWidth="1.5" />
      <ellipse cx="20" cy="14" rx="14" ry="8.5" fill={`url(#${id}g)`} />
      <circle cx="24" cy="13" r="3.8" fill="#FFFFFF" />
      <path d="M18.5 20 H27 V35 H30 V39.5 H18 V35 H21 V24.5 H18.5 Z" fill="#FFFFFF" />
    </svg>
  )
}
