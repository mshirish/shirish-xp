import { useEffect } from "react"
import { site } from "../../data/site"
import { useReducedMotion } from "../../hooks/useReducedMotion"
import { useOsStore } from "../../store/os"
import { BrandMark } from "../brand/BrandMark"
import { Wordmark } from "../brand/Wordmark"
import styles from "./BootScreen.module.css"

const BOOT_MS = 1500

/** Black screen, brand centred, marquee progress bar. Click or any key skips. */
export function BootScreen() {
  const finishBoot = useOsStore((s) => s.finishBoot)
  const reducedMotion = useReducedMotion()

  useEffect(() => {
    if (reducedMotion) {
      finishBoot()
      return
    }
    const timer = window.setTimeout(finishBoot, BOOT_MS)
    window.addEventListener("keydown", finishBoot)
    return () => {
      window.clearTimeout(timer)
      window.removeEventListener("keydown", finishBoot)
    }
  }, [finishBoot, reducedMotion])

  return (
    <div className={styles.boot} onPointerDown={finishBoot} role="status" aria-label="Starting Shirish XP">
      <div className={styles.brand}>
        <BrandMark size={112} />
        <Wordmark size={72} subtitle={site.role} />
      </div>
      <div className={styles.track} aria-hidden="true">
        <div className={styles.blocks}>
          <span />
          <span />
          <span />
        </div>
      </div>
    </div>
  )
}
