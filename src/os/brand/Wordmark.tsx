import { site } from "../../data/site"
import styles from "./Wordmark.module.css"

interface WordmarkProps {
  /** Font size of the name in px; the superscript and subtitle scale with it. */
  size?: number
  /** Small italic line under the name, e.g. the role. */
  subtitle?: string
  className?: string
}

/** "Shirish" in Libre Franklin 900 italic with an orange superscript "xp". */
export function Wordmark({ size = 56, subtitle, className }: WordmarkProps) {
  return (
    <span className={[styles.wordmark, className].filter(Boolean).join(" ")} style={{ fontSize: size }}>
      <span className={styles.name}>
        {site.shortName}
        <sup className={styles.xp}>xp</sup>
      </span>
      {subtitle && <span className={styles.subtitle}>{subtitle}</span>}
    </span>
  )
}
