import { useId } from "react"
import type { IconProps } from "./types"

/** Green glossy right arrow, used by "All Programs". */
export function ArrowIcon({ size = 20, className }: IconProps) {
  const id = useId()
  return (
    <svg width={size} height={size} viewBox="0 0 20 20" className={className} aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id={`${id}a`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#8FE36B" />
          <stop offset="0.5" stopColor="#3AA51F" />
          <stop offset="1" stopColor="#257A12" />
        </linearGradient>
      </defs>
      <path d="M4 2.5 L17 10 L4 17.5 Z" fill={`url(#${id}a)`} stroke="#1D6410" strokeWidth="1" strokeLinejoin="round" />
    </svg>
  )
}
