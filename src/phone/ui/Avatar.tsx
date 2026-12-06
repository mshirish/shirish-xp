import type { CSSProperties } from "react"
import { avatarImage } from "../../data/avatar"
import styles from "./Avatar.module.css"

/**
 * Shirish's photo in a rounded square (radius 12%), with a 1px dark edge and a gloss over the
 * top half. Decorative (alt=""): everywhere it appears, his name is right beside it.
 */
export function Avatar({ size = 44 }: { size?: number }) {
  return (
    <span className={styles.avatar} style={{ "--ph-avatar": `${size}px` } as CSSProperties}>
      <img {...avatarImage(size)} alt="" className={styles.photo} />
    </span>
  )
}
