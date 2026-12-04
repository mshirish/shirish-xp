import { useEffect, useRef, type KeyboardEvent } from "react"
import { NextImageIcon, PreviousImageIcon, SetBackgroundIcon } from "../../assets/icons/ViewerIcons"
import { site } from "../../data/site"
import { canBeBackground, findWallpaper, wallpapers, wallpaperSrcSet } from "../../data/wallpapers"
import { useOsStore } from "../../store/os"
import { useWindowsStore } from "../../store/windows"
import type { AppProps } from "../registry"
import styles from "./ImageViewerApp.module.css"

const copy = site.imageViewer

/**
 * Image Viewer: one picture fitted to the window, with Previous / Next and
 * Set as Desktop Background below. Arrow keys step through My Pictures.
 * Opened with `{ wallpaperId }`; without it, shows the current desktop background.
 */
export default function ImageViewerApp({ windowId, args }: AppProps<"imageviewer">) {
  const openApp = useWindowsStore((s) => s.open)
  const active = useWindowsStore((s) => s.activeId === windowId)
  const currentId = useOsStore((s) => s.wallpaperId)
  const setWallpaper = useOsStore((s) => s.setWallpaper)
  const rootRef = useRef<HTMLDivElement>(null)

  const picture = findWallpaper(args?.wallpaperId ?? currentId)
  const index = wallpapers.indexOf(picture)
  const isBackground = picture.id === currentId
  const portrait = !canBeBackground(picture)
  const setLabel = portrait ? copy.portrait : isBackground ? copy.isBackground : copy.setBackground

  // Show another picture by updating this window's args, so its title follows.
  const step = (delta: number) => {
    const next = wallpapers[(index + delta + wallpapers.length) % wallpapers.length]!
    openApp("imageviewer", { wallpaperId: next.id })
  }

  // Arrow keys need focus inside the viewer: take it when the window becomes active,
  // unless the visitor tabbed onto one of its buttons.
  useEffect(() => {
    const root = rootRef.current
    if (active && root && !root.contains(document.activeElement)) root.focus({ preventScroll: true })
  }, [active])

  const onKeyDown = (e: KeyboardEvent) => {
    if (e.key === "ArrowLeft" || e.key === "ArrowUp") step(-1)
    else if (e.key === "ArrowRight" || e.key === "ArrowDown") step(1)
    else return
    e.preventDefault()
  }

  return (
    <div ref={rootRef} className={styles.app} tabIndex={-1} onKeyDown={onKeyDown}>
      <div className={styles.stage}>
        <img
          key={picture.id}
          className={styles.picture}
          src={picture.src1920}
          srcSet={wallpaperSrcSet(picture)}
          alt={picture.title}
          width={picture.width}
          height={picture.height}
          decoding="async"
          draggable={false}
        />
      </div>
      <div className={styles.toolbar} role="toolbar" aria-label={copy.toolbarLabel} data-no-drag>
        <button
          type="button"
          className={styles.button}
          aria-label={copy.previous}
          title={copy.previous}
          onClick={() => step(-1)}
        >
          <PreviousImageIcon />
        </button>
        <button
          type="button"
          className={styles.button}
          aria-label={copy.next}
          title={copy.next}
          onClick={() => step(1)}
        >
          <NextImageIcon />
        </button>
        <span className={styles.separator} aria-hidden="true" />
        <button
          type="button"
          className={styles.button}
          aria-label={setLabel}
          title={setLabel}
          disabled={isBackground || portrait}
          onClick={() => setWallpaper(picture.id)}
        >
          <SetBackgroundIcon disabled={isBackground || portrait} />
        </button>
      </div>
    </div>
  )
}
