import { useEffect, useState } from "react"
import { preload } from "react-dom"
import { avatarImage } from "../../data/avatar"
import { site } from "../../data/site"
import { findWallpaper, wallpaperSrcSet } from "../../data/wallpapers"
import { useOsStore } from "../../store/os"
import { unlockAudio } from "../sound"
import { BrandMark } from "../brand/BrandMark"
import { Wordmark } from "../brand/Wordmark"
import styles from "./LoginScreen.module.css"

const WELCOME_MS = 600

/** Luna-style login: brand and prompt on the left, the user tile on the right. */
export function LoginScreen() {
  const logIn = useOsStore((s) => s.logIn)
  const [welcoming, setWelcoming] = useState(false)

  // Fetch the current wallpaper (only that one) while the visitor is on this screen.
  const wallpaper = findWallpaper(useOsStore((s) => s.wallpaperId))
  preload(wallpaper.src1920, { as: "image", imageSrcSet: wallpaperSrcSet(wallpaper), fetchPriority: "low" })

  useEffect(() => {
    if (!welcoming) return
    const timer = window.setTimeout(logIn, WELCOME_MS)
    return () => window.clearTimeout(timer)
  }, [welcoming, logIn])

  return (
    <div className={styles.login}>
      <div className={styles.bar} />

      <main className={styles.band}>
        {welcoming ? (
          <p className={styles.welcome} role="status">
            welcome
          </p>
        ) : (
          <>
            <section className={styles.left}>
              <BrandMark size={84} />
              <Wordmark size={54} subtitle={site.role} />
              <p className={styles.prompt}>{site.login.prompt}</p>
            </section>

            <div className={styles.divider} aria-hidden="true" />

            <section className={styles.right}>
              <button
                type="button"
                className={styles.tile}
                onClick={() => {
                  // First user gesture: audio may play from here on.
                  unlockAudio()
                  setWelcoming(true)
                }}
              >
                <span className={styles.avatar}>
                  <img {...avatarImage(56)} alt="" className={styles.photo} />
                </span>
                <span className={styles.who}>
                  <span className={styles.name}>{site.name}</span>
                  <span className={styles.role}>{site.role}</span>
                </span>
              </button>
            </section>
          </>
        )}
      </main>

      <div className={`${styles.bar} ${styles.bottom}`}>
        <p className={styles.footer}>
          {site.login.footer.map((line) => (
            <span key={line}>{line}</span>
          ))}
        </p>
      </div>
    </div>
  )
}
