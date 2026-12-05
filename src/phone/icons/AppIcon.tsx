import type { CSSProperties, ReactNode } from "react"
import styles from "./AppIcon.module.css"

interface AppIconProps {
  /** The tile's background, a CSS gradient. */
  background: string
  /** An SVG drawn on a 62×62 grid. */
  children: ReactNode
}

/** A home screen icon: rounded tile, glyph, gloss over the top half, drop shadow. Decorative. */
export function AppIcon({ background, children }: AppIconProps) {
  return (
    <span className={styles.icon} style={{ "--ph-icon-bg": background } as CSSProperties} aria-hidden="true">
      <svg className={styles.glyph} viewBox="0 0 62 62" focusable="false">
        {children}
      </svg>
    </span>
  )
}
