import { useState, type AnimationEvent } from "react"
import { site } from "../../data/site"
import { useReducedMotion } from "../../hooks/useReducedMotion"
import { usePhoneStore } from "../store/phone"
import { cx } from "../ui/cx"
import { formatLockDate, formatLockTime } from "./clock"
import styles from "./LockScreen.module.css"
import { LockWidget } from "./LockWidget"
import { SlideToUnlock } from "./SlideToUnlock"

/**
 * Shown on every load, like the desktop's login. Unlocking slides the clock band up and the
 * slider band down, then hands over to the home screen (or the deep-linked app).
 */
export function LockScreen({ now }: { now: Date }) {
  const unlock = usePhoneStore((s) => s.unlock)
  const reduced = useReducedMotion()
  const [leaving, setLeaving] = useState(false)

  const start = () => {
    if (reduced) unlock()
    else setLeaving(true)
  }

  const onBandGone = (e: AnimationEvent) => {
    if (leaving && e.target === e.currentTarget) unlock()
  }

  return (
    <div className={cx(styles.lock, leaving && styles.leaving)}>
      <h1 className="visually-hidden">{`${site.phone.osName}, locked`}</h1>
      <div className={styles.clockBand}>
        <time className={styles.time} dateTime={now.toISOString()}>
          {formatLockTime(now)}
        </time>
        <p className={styles.date}>{formatLockDate(now)}</p>
      </div>

      <div className={styles.middle}>
        <LockWidget />
        <a className={styles.simple} href="?view=plain">
          {site.phone.simpleView}
        </a>
      </div>

      <div className={styles.sliderBand} onAnimationEnd={onBandGone}>
        <SlideToUnlock onUnlock={start} />
      </div>
    </div>
  )
}
