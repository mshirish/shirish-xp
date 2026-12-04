import { useId } from "react"
import type { IconProps } from "./types"

/** Stand-in badge for a certification without its own image: a rosette with ribbons. */
export function CertificateIcon({ size = 64, className }: IconProps) {
  const id = useId()
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" className={className} aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id={`${id}g`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#FFE08A" />
          <stop offset="1" stopColor="#D99A14" />
        </linearGradient>
      </defs>
      <path
        d="M22 38 L14 58 L22 54 L26 61 L32 44 Z M42 38 L50 58 L42 54 L38 61 L32 44 Z"
        fill="#3A6FD8"
        stroke="#1E4FA8"
        strokeWidth="1.2"
        strokeLinejoin="round"
      />
      <circle cx="32" cy="27" r="20" fill={`url(#${id}g)`} stroke="#9A6508" strokeWidth="1.5" />
      <circle cx="32" cy="27" r="14" fill="none" stroke="#FFF4C8" strokeWidth="1.5" strokeDasharray="2.5 2.5" />
      <path
        d="M24 27 L30 33 L41 21"
        fill="none"
        stroke="#FFFFFF"
        strokeWidth="4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path d="M19 19 C23 11 33 8 40 11 C31 11 24 15 21 23 Z" fill="#FFFFFF" opacity="0.5" />
    </svg>
  )
}
