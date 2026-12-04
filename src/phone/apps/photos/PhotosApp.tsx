import { useEffect, useRef, useState, type PointerEvent } from "react"
import { phoneAppsById } from "../../../apps/appData"
import { format } from "../../../data/format"
import { site } from "../../../data/site"
import { wallpapers } from "../../../data/wallpapers"
import { NavStack } from "../../nav/NavStack"
import { Screen } from "../../nav/Screen"
import { usePhoneStore, type ScreenEntry } from "../../store/phone"
import { cx } from "../../ui/cx"
import type { PhoneAppProps } from "../index"
import styles from "./PhotosApp.module.css"

const copy = site.phone.photos
const label = phoneAppsById.pictures.label

/** A horizontal move at least this long (px) is a swipe to the next or previous photo. */
const SWIPE = 50

/**
 * Photos on the phone: a 4-column grid, then a full-screen black viewer with swipe, arrow keys,
 * Previous / Next and Set as Wallpaper. Portrait photos can be the phone's wallpaper.
 */
export default function PhotosApp({ app }: PhoneAppProps) {
  const renderScreen = (entry: ScreenEntry) =>
    entry.name === "root" ? <Grid /> : <Viewer startId={entry.slug ?? ""} />
  return <NavStack app={app} renderScreen={renderScreen} />
}

function Grid() {
  const push = usePhoneStore((s) => s.push)
  const current = usePhoneStore((s) => s.wallpaperId)
  return (
    <Screen title={label} surface="white">
      <ul className={styles.grid}>
        {wallpapers.map((photo) => (
          <li key={photo.id}>
            <button
              type="button"
              className={styles.thumb}
              data-photo={photo.id}
              aria-label={photo.title + (photo.id === current ? copy.currentSuffix : "")}
              onClick={() => push("photo", photo.id)}
            >
              <img src={photo.thumb} alt="" width={160} height={160} loading="lazy" decoding="async" />
            </button>
          </li>
        ))}
      </ul>
    </Screen>
  )
}

function Viewer({ startId }: { startId: string }) {
  const current = usePhoneStore((s) => s.wallpaperId)
  const setWallpaper = usePhoneStore((s) => s.setWallpaper)
  const [index, setIndex] = useState(() =>
    Math.max(
      0,
      wallpapers.findIndex((w) => w.id === startId),
    ),
  )
  const [justSet, setJustSet] = useState(false)
  const swipeStart = useRef<number | null>(null)

  const photo = wallpapers[index]!
  const isCurrent = photo.id === current
  const go = (step: number) => {
    setIndex((i) => (i + step + wallpapers.length) % wallpapers.length)
    setJustSet(false)
  }

  // Arrow keys anywhere while the viewer is open (focus starts on the nav title, outside the photo).
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return
      e.preventDefault()
      setIndex((i) => (i + (e.key === "ArrowLeft" ? -1 : 1) + wallpapers.length) % wallpapers.length)
      setJustSet(false)
    }
    document.addEventListener("keydown", onKey)
    return () => document.removeEventListener("keydown", onKey)
  }, [])
  const onPointerDown = (e: PointerEvent) => {
    swipeStart.current = e.clientX
  }
  const onPointerUp = (e: PointerEvent) => {
    if (swipeStart.current === null) return
    const dx = e.clientX - swipeStart.current
    swipeStart.current = null
    if (Math.abs(dx) >= SWIPE) go(dx < 0 ? 1 : -1)
  }

  return (
    <Screen
      title={format(copy.position, { index: index + 1, count: wallpapers.length })}
      back={label}
      surface="black"
      tone="dark"
    >
      <div className={styles.viewer}>
        <div
          className={styles.stage}
          onPointerDown={onPointerDown}
          onPointerUp={onPointerUp}
          onPointerCancel={() => (swipeStart.current = null)}
        >
          <img
            key={photo.id}
            className={styles.photo}
            src={photo.src1920}
            srcSet={`${photo.src1920} 1920w, ${photo.src2560} 2560w`}
            sizes="(max-width: 430px) 100vw, 430px"
            width={photo.width}
            height={photo.height}
            alt={photo.title}
            draggable={false}
          />
          <p className={styles.caption} aria-live="polite">
            {photo.title}
          </p>
        </div>
        <div className={styles.toolbar}>
          <button type="button" className={styles.tool} aria-label={copy.previous} onClick={() => go(-1)}>
            <Arrow direction="left" />
          </button>
          <button
            type="button"
            className={cx(styles.tool, styles.set)}
            // aria-disabled, not disabled: focus stays on it after pressing, so arrows keep working.
            aria-disabled={isCurrent}
            onClick={() => {
              if (isCurrent) return
              setWallpaper(photo.id)
              setJustSet(true)
            }}
          >
            {isCurrent ? (justSet ? copy.wallpaperSet : copy.current) : copy.setWallpaper}
          </button>
          <button type="button" className={styles.tool} aria-label={copy.next} onClick={() => go(1)}>
            <Arrow direction="right" />
          </button>
        </div>
      </div>
    </Screen>
  )
}

function Arrow({ direction }: { direction: "left" | "right" }) {
  return (
    <svg width="22" height="22" viewBox="0 0 22 22" aria-hidden="true">
      <path d={direction === "left" ? "M15 3 6 11l9 8z" : "M7 3l9 8-9 8z"} fill="currentColor" />
    </svg>
  )
}
