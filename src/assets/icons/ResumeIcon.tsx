import { useId } from "react"
import type { IconProps } from "./types"

/** My Resume: a page with a folded corner and a red PDF tag. */
export function ResumeIcon({ size = 32, className }: IconProps) {
  const id = useId()
  const detail = size >= 32
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" className={className} aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id={`${id}p`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#FFFFFF" />
          <stop offset="1" stopColor="#DADDE3" />
        </linearGradient>
        <linearGradient id={`${id}t`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#FF8A7A" />
          <stop offset="0.45" stopColor="#E0321F" />
          <stop offset="1" stopColor="#A9180B" />
        </linearGradient>
      </defs>
      <path d="M10 3.5 H30 L39.5 13 V44.5 H10 Z" fill={`url(#${id}p)`} stroke="#7D838D" strokeWidth="1.2" />
      <path d="M30 3.5 V13 H39.5" fill="#D3D7DE" stroke="#7D838D" strokeWidth="1.2" strokeLinejoin="round" />
      <g fill="#9AA6B8">
        <rect x="14" y="15" width="13" height="2.2" />
        <rect x="14" y="20" width="21" height="2.2" />
        <rect x="14" y="25" width="18" height="2.2" />
      </g>
      <rect x="5.5" y="30" width="27" height="11.5" rx="2" fill={`url(#${id}t)`} stroke="#86130A" strokeWidth="1" />
      {detail && (
        <text
          x="19"
          y="39"
          textAnchor="middle"
          fontFamily="Tahoma, Verdana, sans-serif"
          fontWeight="700"
          fontSize="8.5"
          fill="#FFFFFF"
        >
          PDF
        </text>
      )}
    </svg>
  )
}
