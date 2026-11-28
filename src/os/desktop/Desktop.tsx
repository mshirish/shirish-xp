import { useEffect, useState, type KeyboardEvent } from "react"
import { apps, type AppId } from "../../apps/registry"
import { useHashRoute } from "../../hooks/useHashRoute"
import { useWindowsStore } from "../../store/windows"
import { playSound } from "../sound/useSound"
import { Taskbar } from "../taskbar/Taskbar"
import { WindowLayer } from "../window/WindowLayer"
import { DesktopIcon } from "./DesktopIcon"
import { Wallpaper } from "./Wallpaper"
import styles from "./Desktop.module.css"

const desktopApps = apps.filter((app) => app.desktop)

/** Wallpaper, desktop icons, windows and taskbar. */
export function Desktop() {
  const openApp = useWindowsStore((s) => s.open)
  const [selected, setSelected] = useState<AppId | null>(null)

  useEffect(() => {
    // The login click was the first gesture, so the startup sound may play now.
    playSound("startup")
    // Logging off or shutting down unmounts the desktop: close every window.
    return () => useWindowsStore.getState().closeAll()
  }, [])

  // Deep links open their window; the active window is mirrored to the hash.
  useHashRoute()

  // Up/Down move between desktop icons.
  const onIconsKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key !== "ArrowDown" && e.key !== "ArrowUp") return
    const buttons = Array.from(e.currentTarget.querySelectorAll<HTMLButtonElement>("[data-desktop-icon]"))
    const i = buttons.indexOf(document.activeElement as HTMLButtonElement)
    const next = buttons[i + (e.key === "ArrowDown" ? 1 : -1)]
    if (next) {
      e.preventDefault()
      next.focus()
    }
  }

  return (
    <div
      className={styles.desktop}
      onPointerDown={(e) => {
        // Clicking empty desktop (the wallpaper) clears the selection.
        if ((e.target as Element).closest("[data-wallpaper]")) setSelected(null)
      }}
    >
      <Wallpaper />
      <div className={styles.icons} role="group" aria-label="Desktop" onKeyDown={onIconsKeyDown}>
        {desktopApps.map((app) => (
          <DesktopIcon
            key={app.id}
            app={app}
            selected={selected === app.id}
            onSelect={() => setSelected(app.id)}
            onOpen={() => openApp(app.id)}
          />
        ))}
      </div>
      <WindowLayer />
      <Taskbar />
    </div>
  )
}
