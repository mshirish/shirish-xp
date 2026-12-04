import type { ReactNode } from "react"
import styles from "./HomeScreen.module.css"

/** The glass shelf at the bottom of the home screen, holding the four main apps. */
export function Dock({ children }: { children: ReactNode }) {
  return (
    <nav className={styles.dock} aria-label="Dock">
      <ul className={styles.dockRow}>{children}</ul>
    </nav>
  )
}
