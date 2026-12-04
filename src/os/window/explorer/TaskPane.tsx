import { useId, type ReactNode } from "react"
import { ChevronCircleIcon } from "../../../assets/icons/ChevronCircleIcon"
import styles from "./TaskPane.module.css"
import { cx } from "../../cx"

/** The blue left column of an Explorer window. Holds TaskBoxes. */
export function TaskPane({ label, className, children }: { label: string; className?: string; children: ReactNode }) {
  return (
    <nav className={cx(styles.taskPane, className)} aria-label={label}>
      {children}
    </nav>
  )
}

interface TaskBoxProps {
  title: string
  open: boolean
  onToggle: () => void
  /** The first box in an XP task pane has a deep blue header. */
  special?: boolean
  children: ReactNode
}

/** A collapsible box in the task pane. */
export function TaskBox({ title, open, onToggle, special, children }: TaskBoxProps) {
  const bodyId = useId()
  return (
    <section className={cx(styles.box, special && styles.special)}>
      <h3 className={styles.boxHeading}>
        <button
          type="button"
          className={styles.boxToggle}
          aria-expanded={open}
          aria-controls={bodyId}
          onClick={onToggle}
        >
          <span>{title}</span>
          <ChevronCircleIcon open={open} tone={special ? "dark" : "light"} />
        </button>
      </h3>
      <div id={bodyId} className={styles.boxBody} hidden={!open}>
        {children}
      </div>
    </section>
  )
}
