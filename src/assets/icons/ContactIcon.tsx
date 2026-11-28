import { useId } from "react"
import type { IconProps } from "./types"

/** Contact Me: an envelope with a green send arrow. */
export function ContactIcon({ size = 32, className }: IconProps) {
  const id = useId()
  const detail = size >= 32
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" className={className} aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id={`${id}e`} x1="0" y1="0" x2="0.6" y2="1">
          <stop offset="0" stopColor="#FFFFFF" />
          <stop offset="1" stopColor="#D9E4F4" />
        </linearGradient>
        <linearGradient id={`${id}a`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#A6EC7E" />
          <stop offset="0.5" stopColor="#4DB52E" />
          <stop offset="1" stopColor="#2A8417" />
        </linearGradient>
      </defs>
      <rect x="3.5" y="10" width="35" height="25" rx="2" fill={`url(#${id}e)`} stroke="#4F73AE" strokeWidth="1.3" />
      {detail && <path d="M4.5 34 L16 22.5 M37.5 34 L26 22.5" stroke="#A9BCDD" strokeWidth="1.2" fill="none" />}
      <path d="M4.5 11 L21 25 L37.5 11" fill="none" stroke="#4F73AE" strokeWidth="1.5" strokeLinejoin="round" />
      <path
        d="M24.5 31 H35 V25.5 L45.5 34.5 L35 43.5 V38 H24.5 Z"
        fill={`url(#${id}a)`}
        stroke="#1F6A10"
        strokeWidth="1.2"
        strokeLinejoin="round"
      />
    </svg>
  )
}
