import styles from "./AppPlaceholder.module.css"

/** Temporary body for apps that aren't built yet. */
export function AppPlaceholder({ title, note }: { title: string; note: string }) {
  return (
    <div className={styles.placeholder}>
      <h3>{title}</h3>
      <p>{note}</p>
    </div>
  )
}
