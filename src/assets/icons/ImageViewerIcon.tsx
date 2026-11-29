import { useId } from "react"
import type { IconProps } from "./types"

/** Image Viewer: a framed landscape photo with a magnifying glass over its corner. */
export function ImageViewerIcon({ size = 32, className }: IconProps) {
  const id = useId()
  const detail = size >= 32
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" className={className} aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id={`${id}sky`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#3D86E8" />
          <stop offset="1" stopColor="#A9D2FA" />
        </linearGradient>
        <radialGradient id={`${id}lens`} cx="0.35" cy="0.35" r="0.7">
          <stop offset="0" stopColor="#FFFFFF" stopOpacity="0.9" />
          <stop offset="1" stopColor="#BFE0FF" stopOpacity="0.5" />
        </radialGradient>
      </defs>
      <rect x="3.5" y="6.5" width="36" height="29" rx="1.5" fill="#FFFFFF" stroke="#7D838D" strokeWidth="1.2" />
      <rect x="6.5" y="9.5" width="30" height="23" fill={`url(#${id}sky)`} />
      <path d="M6.5 32.5 V24 Q15 18 23 22.5 T36.5 21 V32.5 Z" fill="#4FA83A" />
      {detail && <circle cx="30" cy="15" r="2.6" fill="#FFF6B0" />}
      {/* Magnifier */}
      <path d="M38 38 L44.5 44.5" stroke="#6B4A1E" strokeWidth="4.5" strokeLinecap="round" />
      <circle cx="33" cy="33" r="7.5" fill={`url(#${id}lens)`} stroke="#5B6573" strokeWidth="2.2" />
    </svg>
  )
}
