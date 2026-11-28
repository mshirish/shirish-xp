import { useEffect, useState } from "react"
import { AboutIcon } from "../../assets/icons/AboutIcon"
import { site } from "../../data/site"
import { useOsStore } from "../../store/os"
import { useWindowsStore } from "../../store/windows"
import { playSound } from "../sound/useSound"
import styles from "./Balloon.module.css"

const SHOW_AFTER_MS = 2_000
const HIDE_AFTER_MS = 10_000

/** Welcome balloon from the tray: once per session, 2s after the desktop appears, auto-hides after 10s. */
export function Balloon() {
  const balloonShown = useOsStore((s) => s.balloonShown)
  const markBalloonShown = useOsStore((s) => s.markBalloonShown)
  const openApp = useWindowsStore((s) => s.open)
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    if (balloonShown) return
    const timer = window.setTimeout(() => {
      markBalloonShown()
      setVisible(true)
      playSound("balloon")
    }, SHOW_AFTER_MS)
    return () => window.clearTimeout(timer)
  }, [balloonShown, markBalloonShown])

  useEffect(() => {
    if (!visible) return
    const timer = window.setTimeout(() => setVisible(false), HIDE_AFTER_MS)
    return () => window.clearTimeout(timer)
  }, [visible])

  if (!visible) return null

  const { title, body, linkPrefix, linkLabel } = site.balloon

  return (
    <div className={styles.balloon} role="status" aria-labelledby="balloon-title">
      <div className={styles.head}>
        <AboutIcon size={16} />
        <strong id="balloon-title">{title}</strong>
        <button type="button" className={styles.close} aria-label="Close" onClick={() => setVisible(false)}>
          <svg viewBox="0 0 12 12" aria-hidden="true">
            <path d="M3 3 L9 9 M9 3 L3 9" stroke="currentColor" strokeWidth="1.6" />
          </svg>
        </button>
      </div>
      <p>{body}</p>
      <p>
        {linkPrefix}{" "}
        <button
          type="button"
          className={styles.link}
          onClick={() => {
            setVisible(false)
            openApp("about")
          }}
        >
          {linkLabel}
        </button>
      </p>
    </div>
  )
}
