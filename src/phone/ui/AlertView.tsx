import { useId } from "react"
import { cx } from "./cx"
import styles from "./Dialog.module.css"
import { useModalDialog } from "./useModalDialog"

interface AlertButton {
  /** A stable key when the label changes ("Copy Link" → "Link copied"), so focus stays on it. */
  id?: string
  label: string
  onPress: () => void
  /** The bolder, default button. */
  primary?: boolean
}

interface AlertViewProps {
  title: string
  message?: string
  buttons: readonly AlertButton[]
  /** Esc. Usually the same as the cancel (or only) button. */
  onClose: () => void
}

/** The glossy dark-blue alert box in the middle of the screen ("Message Sent" / OK). */
export function AlertView({ title, message, buttons, onClose }: AlertViewProps) {
  const { ref, onClick } = useModalDialog(onClose, { closeOnBackdrop: false })
  const titleId = useId()
  const messageId = useId()

  return (
    <dialog
      ref={ref}
      role="alertdialog"
      className={cx(styles.dialog, styles.alert)}
      aria-labelledby={titleId}
      aria-describedby={message ? messageId : undefined}
      onClick={onClick}
    >
      <div className={styles.alertBody}>
        <h2 id={titleId} className={styles.alertTitle}>
          {title}
        </h2>
        {message && (
          <p id={messageId} className={styles.alertMessage}>
            {message}
          </p>
        )}
        <div className={cx(styles.alertButtons, buttons.length > 2 && styles.stacked)}>
          {buttons.map((button) => (
            <button
              key={button.id ?? button.label}
              type="button"
              className={cx(styles.alertButton, button.primary && styles.primary)}
              onClick={button.onPress}
            >
              {button.label}
            </button>
          ))}
        </div>
      </div>
    </dialog>
  )
}
