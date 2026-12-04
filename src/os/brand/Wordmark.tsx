import { site } from "../../data/site"
import styles from "./Wordmark.module.css"
import { cx } from "../cx"

interface WordmarkProps {
  /** Font size of the name (px, or any CSS length); the superscript and subtitle scale with it. */
  size?: number | string
  /** Small italic line under the name, e.g. the role. */
  subtitle?: string
  className?: string
}

/** "Shirish" in Libre Franklin 900 italic with an orange superscript "xp". */
export function Wordmark({ size = 56, subtitle, className }: WordmarkProps) {
  return (
    <span className={cx(styles.wordmark, className)} style={{ fontSize: size }}>
      <span className={styles.name}>
        {site.shortName}
        <sup className={styles.xp}>xp</sup>
      </span>
      {subtitle && <span className={styles.subtitle}>{subtitle}</span>}
    </span>
  )
}
