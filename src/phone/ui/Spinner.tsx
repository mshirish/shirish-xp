import { cx } from "./cx"
import styles from "./Spinner.module.css"

interface SpinnerProps {
  /** Announced to screen readers ("Sending…"). Without it the spinner is decorative. */
  label?: string
  tone?: "light" | "dark"
  size?: number
}

/** The classic twelve-spoke activity indicator. Holds still under reduced motion. */
export function Spinner({ label, tone = "light", size = 20 }: SpinnerProps) {
  return (
    <span
      className={cx(styles.spinner, tone === "dark" && styles.dark)}
      style={{ width: size, height: size }}
      {...(label ? { role: "status", "aria-label": label } : { "aria-hidden": true })}
    >
      <svg viewBox="0 0 24 24" width={size} height={size}>
        {Array.from({ length: 12 }, (_, i) => (
          <rect
            key={i}
            x="11"
            y="1.5"
            width="2"
            height="6"
            rx="1"
            fill="currentColor"
            opacity={0.25 + (0.75 * i) / 11}
            transform={`rotate(${i * 30} 12 12)`}
          />
        ))}
      </svg>
    </span>
  )
}
