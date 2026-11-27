import { useOsStore } from "../../store/os"
import { BrandMark } from "../brand/BrandMark"
import styles from "./ShutdownScreen.module.css"

export function ShutdownScreen() {
  const restart = useOsStore((s) => s.restart)

  return (
    <main className={styles.shutdown}>
      <BrandMark size={64} />
      <p className={styles.message}>It is now safe to close this tab.</p>
      <button type="button" className={styles.restart} onClick={restart} autoFocus>
        Restart
      </button>
    </main>
  )
}
