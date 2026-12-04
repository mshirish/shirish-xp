import { site } from "../../data/site"
import styles from "./LockScreen.module.css"

const initials = site.name
  .split(/\s+/)
  .map((word) => word[0])
  .join("")
  .slice(0, 2)
  .toUpperCase()

/** The notification-style card on the lock screen: avatar, name, role, "Portfolio". */
export function LockWidget() {
  return (
    <div className={styles.widget}>
      <span className={styles.avatar} aria-hidden="true">
        {initials}
      </span>
      <span className={styles.who}>
        <span className={styles.name}>{site.name}</span>
        <span className={styles.role}>{site.role}</span>
      </span>
      <span className={styles.tag}>{site.phone.widgetTag}</span>
    </div>
  )
}
