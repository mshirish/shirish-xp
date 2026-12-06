import { useEffect, useRef, useState, type PointerEvent } from "react"
import { site } from "../../data/site"
import { claimPromo } from "../../features/crosspromo/once"
import { shareUrl } from "../../features/crosspromo/siteUrl"
import { useReducedMotion } from "../../hooks/useReducedMotion"
import { AlertView } from "../ui/AlertView"
import { cx } from "../ui/cx"
import styles from "./PromoBanner.module.css"

const SHOW_AFTER_MS = 1_500
const HIDE_AFTER_MS = 6_000
/** How far up a swipe must go to dismiss the banner. */
const SWIPE_PX = 24

type Phase = "waiting" | "shown" | "leaving" | "gone"

/**
 * A notification banner promoting the desktop version: slides down ~1.5s after unlocking, once
 * per browser session (never with ?view=). Hides after 6s, on ✕ or a swipe up; a tap opens an
 * alert with the site's link and Copy Link. Under reduced motion it fades in and hides at once.
 */
export function PromoBanner() {
  const reduced = useReducedMotion()
  const [phase, setPhase] = useState<Phase>("waiting")
  const [alertOpen, setAlertOpen] = useState(false)
  const [copied, setCopied] = useState(false)
  const [drag, setDrag] = useState(0)
  const startY = useRef<number | null>(null)
  const swiped = useRef(false)
  const copy = site.phone.promo

  useEffect(() => {
    const timer = window.setTimeout(
      () => setPhase(claimPromo("phone", window.location.search) ? "shown" : "gone"),
      SHOW_AFTER_MS,
    )
    return () => window.clearTimeout(timer)
  }, [])

  useEffect(() => {
    if (phase !== "shown") return
    const timer = window.setTimeout(() => setPhase(reduced ? "gone" : "leaving"), HIDE_AFTER_MS)
    return () => window.clearTimeout(timer)
  }, [phase, reduced])

  const hide = () => setPhase(reduced ? "gone" : "leaving")

  const onPointerDown = (e: PointerEvent<HTMLButtonElement>) => {
    startY.current = e.clientY
    swiped.current = false
    e.currentTarget.setPointerCapture?.(e.pointerId)
  }
  const onPointerMove = (e: PointerEvent) => {
    if (startY.current === null) return
    const dy = Math.min(0, e.clientY - startY.current)
    if (dy < -6) swiped.current = true
    setDrag(dy)
  }
  const onPointerEnd = () => {
    if (startY.current === null) return
    startY.current = null
    if (drag <= -SWIPE_PX) hide()
    setDrag(0)
  }

  const url = shareUrl(window.location.origin)
  const copyLink = () => {
    navigator.clipboard?.writeText(url).then(
      () => setCopied(true),
      () => {}, // Denied or unavailable: the link is on screen to copy by hand.
    )
  }

  const visible = phase === "shown" || phase === "leaving"

  return (
    <>
      <div className={styles.region} aria-live="polite">
        {visible && (
          <div
            className={cx(styles.banner, phase === "leaving" ? styles.leave : reduced ? styles.fade : styles.enter)}
            style={drag ? { translate: `0 ${drag}px` } : undefined}
            onAnimationEnd={() => phase === "leaving" && setPhase("gone")}
            data-testid="promo-banner"
          >
            <button
              type="button"
              className={styles.body}
              onPointerDown={onPointerDown}
              onPointerMove={onPointerMove}
              onPointerUp={onPointerEnd}
              onPointerCancel={onPointerEnd}
              onClick={() => {
                if (swiped.current) {
                  swiped.current = false
                  return
                }
                setPhase("gone")
                setAlertOpen(true)
              }}
            >
              <span className={styles.head}>
                <span className={styles.icon} aria-hidden="true">
                  S
                </span>
                <strong className={styles.app}>{site.phone.osName}</strong>
                <span className={styles.time}>{copy.time}</span>
              </span>
              <span className={styles.text}>{copy.text}</span>
            </button>
            <button type="button" className={styles.dismiss} aria-label={copy.dismiss} onClick={hide}>
              <svg viewBox="0 0 12 12" aria-hidden="true">
                <path d="M3 3 L9 9 M9 3 L3 9" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
              </svg>
            </button>
          </div>
        )}
      </div>
      {alertOpen && (
        <AlertView
          title={copy.alertTitle}
          message={url}
          buttons={[
            { id: "copy", label: copied ? copy.linkCopied : copy.copyLink, onPress: copyLink },
            { id: "ok", label: copy.ok, primary: true, onPress: () => setAlertOpen(false) },
          ]}
          onClose={() => setAlertOpen(false)}
        />
      )}
    </>
  )
}
