import { useId } from "react"
import type { IconProps } from "./types"

/** My Pictures: a yellow folder with a landscape photo tucked in the front. */
export function PicturesIcon({ size = 32, className }: IconProps) {
  const id = useId()
  const detail = size >= 32
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" className={className} aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id={`${id}back`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#F7D774" />
          <stop offset="1" stopColor="#D9A92E" />
        </linearGradient>
        <linearGradient id={`${id}front`} x1="0" y1="0" x2="0.3" y2="1">
          <stop offset="0" stopColor="#FFF0A8" />
          <stop offset="0.5" stopColor="#F9D65C" />
          <stop offset="1" stopColor="#E3AE2C" />
        </linearGradient>
        <linearGradient id={`${id}sky`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#3D86E8" />
          <stop offset="1" stopColor="#A9D2FA" />
        </linearGradient>
      </defs>
      {/* Folder back with its tab */}
      <path
        d="M3.5 10.5 Q3.5 8.5 5.5 8.5 H17 L20.5 12 H41 Q43 12 43 14 V40 H3.5 Z"
        fill={`url(#${id}back)`}
        stroke="#A87A12"
        strokeWidth="1.2"
        strokeLinejoin="round"
      />
      {/* The photo, tilted, sticking out of the folder */}
      <g transform="rotate(-8 26 22)">
        <rect x="13" y="9" width="27" height="21" fill="#FFFFFF" stroke="#8C8C8C" strokeWidth="1" />
        <rect x="15.5" y="11.5" width="22" height="16" fill={`url(#${id}sky)`} />
        <path d="M15.5 27.5 V22 Q22 17.5 28 20.5 T37.5 19.5 V27.5 Z" fill="#4FA83A" />
        {detail && <circle cx="33" cy="15.5" r="2.2" fill="#FFF6B0" />}
      </g>
      {/* Folder front */}
      <path
        d="M2.5 21 Q2.5 19.5 4 19.5 H44.5 Q46 19.5 45.6 21 L42.5 41.5 Q42.2 43 40.7 43 H5.6 Q4.1 43 3.9 41.5 Z"
        fill={`url(#${id}front)`}
        stroke="#A87A12"
        strokeWidth="1.2"
        strokeLinejoin="round"
      />
      {detail && <path d="M5 22.5 H43" stroke="#FFF8D2" strokeWidth="1.2" strokeLinecap="round" opacity="0.9" />}
    </svg>
  )
}
