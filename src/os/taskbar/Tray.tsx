import { Clock } from "./Clock"
import styles from "./Taskbar.module.css"

/** Notification area. The speaker toggle and balloon arrive in Prompt 3. */
export function Tray() {
  return (
    <div className={styles.tray}>
      <Clock />
    </div>
  )
}
