import { useOsStore } from "../../store/os"
import { Wallpaper } from "./Wallpaper"
import styles from "./Desktop.module.css"

/**
 * Desktop stub: wallpaper only. Icons, windows and the taskbar come next;
 * the floating panel is temporary so each phase can be clicked through.
 */
export function Desktop() {
  const logOff = useOsStore((s) => s.logOff)
  const shutDown = useOsStore((s) => s.shutDown)

  return (
    <div className={styles.desktop}>
      <Wallpaper />
      <div className={styles.stubPanel} role="group" aria-label="Session (temporary)">
        <span>Desktop stub</span>
        <button type="button" onClick={logOff}>
          Log Off
        </button>
        <button type="button" onClick={shutDown}>
          Shut Down
        </button>
      </div>
    </div>
  )
}
