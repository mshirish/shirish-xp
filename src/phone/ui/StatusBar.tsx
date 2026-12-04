import { site } from "../../data/site"
import { cx } from "./cx"
import styles from "./StatusBar.module.css"

interface StatusBarProps {
  /** Translucent over the wallpaper (lock, home) or solid blue-grey (inside apps). */
  variant: "glass" | "solid"
  /** The lock screen shows a padlock in the middle; everywhere else shows the time. */
  center: "lock" | "time"
  time: string
}

/** Signal bars + "Shirish OS", padlock or time, battery. Decorative: the lock screen states the time. */
export function StatusBar({ variant, center, time }: StatusBarProps) {
  return (
    <div className={cx(styles.bar, variant === "glass" ? styles.glass : styles.solid)} aria-hidden="true">
      <span className={styles.left}>
        <Signal />
        {site.phone.osName}
      </span>
      <span className={styles.center}>{center === "lock" ? <Padlock /> : time}</span>
      <span className={styles.right}>
        <Battery />
      </span>
    </div>
  )
}

function Signal() {
  return (
    <svg width="20" height="12" viewBox="0 0 20 12" className={styles.signal}>
      {[0, 1, 2, 3, 4].map((i) => (
        <rect key={i} x={i * 4} y={10 - i * 2.2} width="3" height={2 + i * 2.2} rx="0.5" opacity={i === 4 ? 0.35 : 1} />
      ))}
    </svg>
  )
}

function Padlock() {
  return (
    <svg width="11" height="14" viewBox="0 0 11 14">
      <path d="M2.5 6V4a3 3 0 0 1 6 0v2" fill="none" stroke="currentColor" strokeWidth="1.8" />
      <rect x="0.5" y="6" width="10" height="8" rx="1.5" fill="currentColor" />
    </svg>
  )
}

function Battery() {
  return (
    <svg width="24" height="12" viewBox="0 0 24 12">
      <rect x="0.75" y="0.75" width="20" height="10.5" rx="2" fill="none" stroke="currentColor" strokeWidth="1.5" />
      <rect x="2.5" y="2.5" width="16.5" height="7" rx="1" fill="currentColor" />
      <rect x="21.5" y="4" width="2" height="4" rx="0.8" fill="currentColor" />
    </svg>
  )
}
