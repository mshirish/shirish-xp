import type { CSSProperties, ImgHTMLAttributes, ReactNode } from "react"
import styles from "./AppIcon.module.css"

interface AppIconProps {
  /** The tile's background, a CSS gradient (shows behind a photo until it loads). */
  background: string
  /** An SVG drawn on a 62×62 grid. */
  children?: ReactNode
  /** A photo filling the tile instead of a glyph (src, srcSet, sizes, width, height). */
  image?: ImgHTMLAttributes<HTMLImageElement>
}

/** A home screen icon: rounded tile, glyph or photo, gloss over the top half, drop shadow. Decorative. */
export function AppIcon({ background, children, image }: AppIconProps) {
  return (
    <span className={styles.icon} style={{ "--ph-icon-bg": background } as CSSProperties} aria-hidden="true">
      {image ? (
        <img {...image} className={styles.photo} alt="" />
      ) : (
        <svg className={styles.glyph} viewBox="0 0 62 62" focusable="false">
          {children}
        </svg>
      )}
    </span>
  )
}
