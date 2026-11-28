import type { IconProps } from "./types"

interface ChevronCircleIconProps extends IconProps {
  /** Up chevrons when the box is open (click to collapse), down when collapsed. */
  open: boolean
  /** "dark" sits on the deep blue header of the first task-pane box. */
  tone?: "light" | "dark"
}

/** Task-pane collapse button: a white disc with a double chevron. */
export function ChevronCircleIcon({ open, tone = "light", size = 18, className }: ChevronCircleIconProps) {
  const stroke = tone === "dark" ? "#215DC6" : "#3D6BC9"
  return (
    <svg width={size} height={size} viewBox="0 0 18 18" className={className} aria-hidden="true" focusable="false">
      <circle cx="9" cy="9" r="8" fill="#FFFFFF" stroke="#B9C8EA" strokeWidth="1" />
      <path
        d="M5.5 9 L9 5.8 L12.5 9 M5.5 12.6 L9 9.4 L12.5 12.6"
        transform={open ? undefined : "rotate(180 9 9.2)"}
        fill="none"
        stroke={stroke}
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}
