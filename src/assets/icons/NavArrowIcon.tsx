import { useId } from "react"
import type { IconProps } from "./types"

interface NavArrowIconProps extends IconProps {
  direction: "back" | "forward"
  /** Greyed out, as on a toolbar with no history. */
  disabled?: boolean
}

/** Toolbar Back / Forward: a glossy green disc with a white arrow. Grey when disabled. */
export function NavArrowIcon({ direction, disabled = false, size = 26, className }: NavArrowIconProps) {
  const id = useId()
  const [light, mid, dark, edge] = disabled
    ? ["#F2F2F2", "#C9C9C9", "#A3A3A3", "#8C8C8C"]
    : ["#B5F09A", "#4CB83A", "#2A8A1C", "#1E6B12"]
  return (
    <svg width={size} height={size} viewBox="0 0 26 26" className={className} aria-hidden="true" focusable="false">
      <defs>
        <radialGradient id={`${id}d`} cx="0.35" cy="0.3" r="0.8">
          <stop offset="0" stopColor={light} />
          <stop offset="0.5" stopColor={mid} />
          <stop offset="1" stopColor={dark} />
        </radialGradient>
        <linearGradient id={`${id}g`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#FFFFFF" stopOpacity="0.7" />
          <stop offset="1" stopColor="#FFFFFF" stopOpacity="0" />
        </linearGradient>
      </defs>
      <circle cx="13" cy="13" r="11.5" fill={`url(#${id}d)`} stroke={edge} strokeWidth="1" />
      <ellipse cx="12" cy="8" rx="8" ry="4.5" fill={`url(#${id}g)`} />
      <path
        d="M7 13 H18.5 M13.5 8 L18.5 13 L13.5 18"
        transform={direction === "back" ? "rotate(180 13 13)" : undefined}
        fill="none"
        stroke="#FFFFFF"
        strokeWidth="2.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}
