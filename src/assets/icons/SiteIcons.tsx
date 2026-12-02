import type { ReactNode } from "react"
import type { IconProps } from "./types"

/*
 * Line icons for the page inside My Projects (gallery arrows). 24px grid, 1.8 stroke,
 * currentColor, so they follow the text color.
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

export const ChevronIcon = ({ direction, ...p }: IconProps & { direction: "left" | "right" }) => (
  <Line {...p}>
    <path d={direction === "left" ? "M14.5 5.5 8 12l6.5 6.5" : "M9.5 5.5 16 12l-6.5 6.5"} />
  </Line>
)
