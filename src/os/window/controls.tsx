import styles from "./controls.module.css"

interface WindowControlsProps {
  maximized: boolean
  onMinimize: () => void
  onToggleMaximize: () => void
  onClose: () => void
}

/** Minimize / maximize-restore / close, 21×21 glossy buttons. */
export function WindowControls({ maximized, onMinimize, onToggleMaximize, onClose }: WindowControlsProps) {
  return (
    // data-no-drag keeps react-rnd from starting a drag on the buttons.
    <div className={styles.controls} data-no-drag onDoubleClick={(e) => e.stopPropagation()}>
      <button type="button" className={styles.control} aria-label="Minimize" title="Minimize" onClick={onMinimize}>
        <svg viewBox="0 0 21 21" aria-hidden="true">
          <rect x="5" y="13" width="7" height="3" fill="#fff" />
        </svg>
      </button>
      <button
        type="button"
        className={styles.control}
        aria-label={maximized ? "Restore" : "Maximize"}
        title={maximized ? "Restore Down" : "Maximize"}
        onClick={onToggleMaximize}
      >
        {maximized ? (
          <svg viewBox="0 0 21 21" aria-hidden="true">
            <path d="M8.5 8 V4.5 H16.5 V12 H13" fill="none" stroke="#fff" strokeWidth="1" />
            <rect x="8" y="4" width="9" height="2" fill="#fff" />
            <rect x="4.5" y="8.5" width="8" height="8" fill="none" stroke="#fff" strokeWidth="1" />
            <rect x="4" y="8" width="9" height="2" fill="#fff" />
          </svg>
        ) : (
          <svg viewBox="0 0 21 21" aria-hidden="true">
            <rect x="5.5" y="5.5" width="10" height="10" fill="none" stroke="#fff" strokeWidth="1" />
            <rect x="5" y="5" width="11" height="3" fill="#fff" />
          </svg>
        )}
      </button>
      <button
        type="button"
        className={`${styles.control} ${styles.close}`}
        aria-label="Close"
        title="Close"
        onClick={onClose}
      >
        <svg viewBox="0 0 21 21" aria-hidden="true">
          <path d="M6 6 L15 15 M15 6 L6 15" stroke="#fff" strokeWidth="2" strokeLinecap="square" />
        </svg>
      </button>
    </div>
  )
}
