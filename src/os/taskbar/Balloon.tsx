import { useCallback, useEffect, useState } from "react"
import { AboutIcon } from "../../assets/icons/AboutIcon"
import { site } from "../../data/site"
import { claimPromo } from "../../features/crosspromo/once"
import { ExternalLink } from "../links/ExternalLink"
import { useOsStore } from "../../store/os"
import { useWindowsStore } from "../../store/windows"
import { playSound } from "../sound"
import styles from "./Balloon.module.css"
import { hasQrCode, QrDialog } from "./QrDialog"

const SHOW_AFTER_MS = 2_000
const HIDE_AFTER_MS = 10_000

/**
 * Welcome balloon from the tray: once per session, 2s after the desktop appears, auto-hides after
 * 10s. Once per browser session (not with ?view=) it also promotes the phone version.
 */
export function Balloon() {
  const balloonShown = useOsStore((s) => s.balloonShown)
  const markBalloonShown = useOsStore((s) => s.markBalloonShown)
  const openApp = useWindowsStore((s) => s.open)
  const [visible, setVisible] = useState(false)
  const [promo, setPromo] = useState(false)
  const [qrOpen, setQrOpen] = useState(false)
  const closeQr = useCallback(() => setQrOpen(false), [])

  useEffect(() => {
    if (balloonShown) return
    const timer = window.setTimeout(() => {
      markBalloonShown()
      setPromo(claimPromo("desktop", window.location.search))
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

  const { title, body, linkPrefix, linkLabel, phone } = site.balloon

  return (
    <>
      {visible && (
        <div className={styles.balloon} role="status" aria-live="polite" aria-labelledby="balloon-title">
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
          {promo && (
            <p className={styles.promo}>
              {phone.text}{" "}
              <span className={styles.promoLinks}>
                {hasQrCode && (
                  <button
                    type="button"
                    className={styles.link}
                    onClick={() => {
                      setVisible(false)
                      setQrOpen(true)
                    }}
                  >
                    {phone.scanQr}
                  </button>
                )}
                <ExternalLink href="?view=phone" className={styles.link}>
                  {phone.preview}
                </ExternalLink>
              </span>
            </p>
          )}
        </div>
      )}
      {qrOpen && <QrDialog onClose={closeQr} />}
    </>
  )
}
