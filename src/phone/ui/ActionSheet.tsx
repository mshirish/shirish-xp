import { useId } from "react"
import { cx } from "./cx"
import styles from "./Dialog.module.css"
import { useModalDialog } from "./useModalDialog"

export interface SheetAction {
  label: string
  onSelect: () => void
  /** The current choice (e.g. the active filter): shows a check mark. */
  checked?: boolean
  destructive?: boolean
}

interface ActionSheetProps {
  title?: string
  actions: readonly SheetAction[]
  cancelLabel?: string
  onClose: () => void
}

/**
 * A modal sheet of choices that slides up from the bottom. Picking one runs it and closes;
 * Cancel, Esc or a tap outside just close.
 */
export function ActionSheet({ title, actions, cancelLabel = "Cancel", onClose }: ActionSheetProps) {
  const { ref, onClick } = useModalDialog(onClose)
  const titleId = useId()

  return (
    <dialog
      ref={ref}
      className={cx(styles.dialog, styles.sheet)}
      aria-labelledby={title ? titleId : undefined}
      onClick={onClick}
    >
      <div className={styles.sheetBody}>
        {title && (
          <h2 id={titleId} className={styles.sheetTitle}>
            {title}
          </h2>
        )}
        {actions.map((action) => (
          <button
            key={action.label}
            type="button"
            className={cx(styles.sheetButton, action.destructive && styles.destructive)}
            aria-current={action.checked || undefined}
            onClick={() => {
              action.onSelect()
              onClose()
            }}
          >
            {action.label}
            {action.checked && (
              <svg className={styles.check} width="16" height="13" viewBox="0 0 16 13" aria-hidden="true">
                <path d="M1.5 7 6 11.5 14.5 1.5" fill="none" stroke="currentColor" strokeWidth="2.6" />
              </svg>
            )}
          </button>
        ))}
        <button type="button" className={cx(styles.sheetButton, styles.cancel)} onClick={onClose}>
          {cancelLabel}
        </button>
      </div>
    </dialog>
  )
}
