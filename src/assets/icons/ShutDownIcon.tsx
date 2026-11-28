import { useId } from "react"
import type { IconProps } from "./types"

/** Shut Down: a red rounded square with a white power symbol. */
export function ShutDownIcon({ size = 24, className }: IconProps) {
  const id = useId()
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" className={className} aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id={`${id}b`} x1="0.2" y1="0" x2="0.8" y2="1">
          <stop offset="0" stopColor="#FF9B80" />
          <stop offset="0.5" stopColor="#E2401F" />
          <stop offset="1" stopColor="#A82306" />
        </linearGradient>
      </defs>
      <rect x="1" y="1" width="22" height="22" rx="4" fill={`url(#${id}b)`} stroke="#fff" strokeWidth="1" />
      <path d="M8.2 7.8 A6 6 0 1 0 15.8 7.8" fill="none" stroke="#fff" strokeWidth="2" strokeLinecap="round" />
      <path d="M12 5 V12" stroke="#fff" strokeWidth="2" strokeLinecap="round" />
    </svg>
  )
}
