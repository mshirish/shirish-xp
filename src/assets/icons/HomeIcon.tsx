import { useId } from "react"
import type { IconProps } from "./types"

/** Toolbar Home: a small house with a red roof, cream walls and a blue door. */
export function HomeIcon({ size = 24, className }: IconProps) {
  const id = useId()
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" className={className} aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id={`${id}r`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#F38A6A" />
          <stop offset="1" stopColor="#C2361C" />
        </linearGradient>
        <linearGradient id={`${id}w`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#FFFFFF" />
          <stop offset="1" stopColor="#E2DCC8" />
        </linearGradient>
        <linearGradient id={`${id}d`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#6FA8F0" />
          <stop offset="1" stopColor="#1F56C4" />
        </linearGradient>
      </defs>
      <rect x="15.5" y="3.5" width="3" height="6" fill="#9A5A3A" stroke="#6B3B22" strokeWidth="0.8" />
      <path d="M5 11.5 V21 H19 V11.5 L12 5.5 Z" fill={`url(#${id}w)`} stroke="#8C8470" strokeWidth="0.9" />
      <path
        d="M1.8 12.6 L12 3.4 L22.2 12.6 L20.6 14 L12 6.4 L3.4 14 Z"
        fill={`url(#${id}r)`}
        stroke="#8E2410"
        strokeWidth="0.9"
        strokeLinejoin="round"
      />
      <rect x="10" y="14" width="4.4" height="7" rx="0.6" fill={`url(#${id}d)`} stroke="#173F94" strokeWidth="0.8" />
      <rect x="6.6" y="13.4" width="2.4" height="2.4" fill="#BFE0FF" stroke="#5C7FB8" strokeWidth="0.6" />
      <rect x="15.4" y="13.4" width="2.4" height="2.4" fill="#BFE0FF" stroke="#5C7FB8" strokeWidth="0.6" />
    </svg>
  )
}
