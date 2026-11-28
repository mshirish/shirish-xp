import { BrandMark } from "../brand/BrandMark"
import styles from "./Taskbar.module.css"

interface StartButtonProps {
  open?: boolean
  onClick?: () => void
}

/** Green Start button. The Start menu itself arrives in Prompt 3. */
export function StartButton({ open = false, onClick }: StartButtonProps) {
  return (
    <button
      type="button"
      className={styles.start}
      aria-label="Start"
      aria-haspopup="menu"
      aria-expanded={open}
      data-open={open || undefined}
      onClick={onClick}
    >
      <BrandMark size={18} />
      <span className={styles.startLabel}>start</span>
    </button>
  )
}
