import { useEffect } from "react"
import { useWindowsStore } from "../../store/windows"
import { Taskbar } from "../taskbar/Taskbar"
import { WindowLayer } from "../window/WindowLayer"
import { DevPanel } from "./DevPanel"
import { Wallpaper } from "./Wallpaper"
import styles from "./Desktop.module.css"

/** Wallpaper, windows and taskbar. Desktop icons arrive in Prompt 3. */
export function Desktop() {
  // Logging off or shutting down unmounts the desktop: close every window.
  useEffect(() => () => useWindowsStore.getState().closeAll(), [])

  return (
    <div className={styles.desktop}>
      <Wallpaper />
      <WindowLayer />
      <Taskbar />
      <DevPanel />
    </div>
  )
}
