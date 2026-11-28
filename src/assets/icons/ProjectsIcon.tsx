import { useId } from "react"
import type { IconProps } from "./types"

/** My Projects: a blue globe with a silver orbit ring and a small satellite. */
export function ProjectsIcon({ size = 32, className }: IconProps) {
  const id = useId()
  const detail = size >= 32
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" className={className} aria-hidden="true" focusable="false">
      <defs>
        <radialGradient id={`${id}b`} cx="0.35" cy="0.3" r="0.8">
          <stop offset="0" stopColor="#A8E6FF" />
          <stop offset="0.45" stopColor="#2F8BE6" />
          <stop offset="1" stopColor="#0B3F99" />
        </radialGradient>
        <linearGradient id={`${id}r`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#FFFFFF" />
          <stop offset="0.5" stopColor="#BFD3E6" />
          <stop offset="1" stopColor="#7FA6C9" />
        </linearGradient>
        <linearGradient id={`${id}g`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#FFFFFF" stopOpacity="0.75" />
          <stop offset="1" stopColor="#FFFFFF" stopOpacity="0" />
        </linearGradient>
      </defs>
      {/* Back half of the ring, behind the globe */}
      <g transform="rotate(-24 24 24)">
        <path d="M2 24 A22 8 0 0 1 46 24" fill="none" stroke={`url(#${id}r)`} strokeWidth="2.5" opacity="0.7" />
      </g>
      <circle cx="24" cy="24" r="17" fill={`url(#${id}b)`} stroke="#0A3A8F" strokeWidth="1.2" />
      {detail && (
        <g fill="none" stroke="#FFFFFF" strokeOpacity="0.4" strokeWidth="1">
          <ellipse cx="24" cy="24" rx="7.5" ry="17" />
          <path d="M7 24 H41 M9.5 15.5 H38.5 M9.5 32.5 H38.5" />
        </g>
      )}
      <ellipse cx="20" cy="15" rx="10" ry="6" fill={`url(#${id}g)`} />
      {/* Front half of the ring and the satellite */}
      <g transform="rotate(-24 24 24)">
        <path d="M2 24 A22 8 0 0 0 46 24" fill="none" stroke={`url(#${id}r)`} strokeWidth="2.5" />
        <circle cx="39.6" cy="29.7" r="2.6" fill="#E8FBFF" stroke="#3B6E9E" strokeWidth="1" />
      </g>
    </svg>
  )
}
