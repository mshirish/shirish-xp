import { useId } from "react"
import type { IconProps } from "./types"

/** Command Prompt: a small black console window with a prompt. */
export function CmdIcon({ size = 32, className }: IconProps) {
  const id = useId()
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" className={className} aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id={`${id}t`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#A9C2EE" />
          <stop offset="1" stopColor="#3F64B5" />
        </linearGradient>
        <linearGradient id={`${id}s`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#2A2A2A" />
          <stop offset="1" stopColor="#050505" />
        </linearGradient>
      </defs>
      <rect x="3.5" y="6.5" width="41" height="35" rx="2.5" fill={`url(#${id}s)`} stroke="#4A5568" strokeWidth="1.3" />
      <path d="M3.5 9 A2.5 2.5 0 0 1 6 6.5 H42 A2.5 2.5 0 0 1 44.5 9 V13.5 H3.5 Z" fill={`url(#${id}t)`} />
      <path d="M10 20 L17 25 L10 30" fill="none" stroke="#E6E6E6" strokeWidth="3" strokeLinecap="square" />
      <rect x="19" y="29" width="11" height="3" fill="#E6E6E6" />
    </svg>
  )
}
