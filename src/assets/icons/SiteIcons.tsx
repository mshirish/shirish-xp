import type { ReactNode } from "react"
import type { IconProps } from "./types"

/*
 * Line icons for the modern dark site inside My Projects (filters, search, gallery
 * arrows). 24px grid, 1.8 stroke, currentColor, so they follow the text color.
 */
function Line({ size = 18, className, children }: IconProps & { children: ReactNode }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      className={className}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      {children}
    </svg>
  )
}

export const AllIcon = (p: IconProps) => (
  <Line {...p}>
    <path d="M3.5 11 12 4l8.5 7" />
    <path d="M5.5 9.5V20h4.5v-6h4v6h4.5V9.5" />
  </Line>
)

export const CloudIcon = (p: IconProps) => (
  <Line {...p}>
    <path d="M7 18.5h10.5a4 4 0 0 0 .6-7.95A6 6 0 0 0 6.6 9.6 4.5 4.5 0 0 0 7 18.5Z" />
  </Line>
)

export const ServerIcon = (p: IconProps) => (
  <Line {...p}>
    <rect x="4" y="4" width="16" height="6.5" rx="1.5" />
    <rect x="4" y="13.5" width="16" height="6.5" rx="1.5" />
    <path d="M7.5 7.25h.01M7.5 16.75h.01M11 7.25h5M11 16.75h5" />
  </Line>
)

export const SparkIcon = (p: IconProps) => (
  <Line {...p}>
    <path d="M10 3.5c.6 3.6 2.4 5.4 6 6-3.6.6-5.4 2.4-6 6-.6-3.6-2.4-5.4-6-6 3.6-.6 5.4-2.4 6-6Z" />
    <path d="M17.5 14c.3 1.7 1.1 2.5 2.8 2.8-1.7.3-2.5 1.1-2.8 2.8-.3-1.7-1.1-2.5-2.8-2.8 1.7-.3 2.5-1.1 2.8-2.8Z" />
  </Line>
)

export const TrophyIcon = (p: IconProps) => (
  <Line {...p}>
    <path d="M7.5 4h9v5a4.5 4.5 0 0 1-9 0V4Z" />
    <path d="M7.5 6H4.5v1.5A3 3 0 0 0 7.6 10.5M16.5 6h3v1.5a3 3 0 0 1-3.1 3" />
    <path d="M12 13.5V17M8.5 20h7M9.5 17h5v3h-5z" />
  </Line>
)

export const SearchIcon = (p: IconProps) => (
  <Line {...p}>
    <circle cx="10.5" cy="10.5" r="6" />
    <path d="m15 15 5 5" />
  </Line>
)

export const ChevronIcon = ({ direction, ...p }: IconProps & { direction: "left" | "right" }) => (
  <Line {...p}>
    <path d={direction === "left" ? "M14.5 5.5 8 12l6.5 6.5" : "M9.5 5.5 16 12l-6.5 6.5"} />
  </Line>
)
