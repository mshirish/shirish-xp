import type { CSSProperties } from "react"
import { site } from "../../data/site"
import styles from "./Avatar.module.css"

const initials = site.name
  .split(/\s+/)
  .map((word) => word[0])
  .join("")
  .slice(0, 2)
  .toUpperCase()

/** Shirish's initials on a glossy blue tile, until a photo lands. Decorative. */
export function Avatar({ size = 44 }: { size?: number }) {
  return (
    <span className={styles.avatar} style={{ "--ph-avatar": `${size}px` } as CSSProperties} aria-hidden="true">
      {initials}
    </span>
  )
}
