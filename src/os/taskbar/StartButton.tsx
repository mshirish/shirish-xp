import type { Ref } from "react"
import { BrandMark } from "../brand/BrandMark"
import styles from "./Taskbar.module.css"

interface StartButtonProps {
  open: boolean
  onClick: () => void
  ref?: Ref<HTMLButtonElement>
}

/** Green Start button: BrandMark + italic "start". */
export function StartButton({ open, onClick, ref }: StartButtonProps) {
  return (
    <button
      ref={ref}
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
