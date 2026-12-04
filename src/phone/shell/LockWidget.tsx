import { site } from "../../data/site"
import { Avatar } from "../ui/Avatar"
import styles from "./LockScreen.module.css"

/** The notification-style card on the lock screen: avatar, name, role, "Portfolio". */
export function LockWidget() {
  return (
    <div className={styles.widget}>
      <Avatar />
      <span className={styles.who}>
        <span className={styles.name}>{site.name}</span>
        <span className={styles.role}>{site.role}</span>
      </span>
      <span className={styles.tag}>{site.phone.widgetTag}</span>
    </div>
  )
}
