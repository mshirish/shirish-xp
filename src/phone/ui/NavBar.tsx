import type { ButtonHTMLAttributes, ReactNode } from "react"
import { cx } from "./cx"
import styles from "./NavBar.module.css"

interface NavBarProps {
  title: ReactNode
  /** Usually a NavButton ("Home") or a BackButton. */
  left?: ReactNode
  right?: ReactNode
  /** "dark": translucent black, over photos. */
  tone?: "blue" | "dark"
}

/**
 * The blue-grey bar on top of every app screen. The title is the screen's heading; NavStack
 * focuses it (data-nav-title) when the screen opens, is pushed or popped back to.
 */
export function NavBar({ title, left, right, tone = "blue" }: NavBarProps) {
  return (
    <header className={cx(styles.bar, tone === "dark" && styles.dark)}>
      <div className={styles.left}>{left}</div>
      <h1 className={styles.title} tabIndex={-1} data-nav-title="">
        {title}
      </h1>
      <div className={styles.right}>{right}</div>
    </header>
  )
}

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement>

/** A rectangular glossy nav bar button. `blue` is for the screen's main action (Send). */
export function NavButton({
  variant = "plain",
  className,
  children,
  ...props
}: ButtonProps & { variant?: "plain" | "blue" }) {
  return (
    <button type="button" className={cx(styles.hit, className)} {...props}>
      <span className={cx(styles.face, variant === "blue" && styles.blue)}>{children}</span>
    </button>
  )
}

/** The arrow-shaped back button, labelled with the previous screen's title. */
export function BackButton({ className, children, ...props }: ButtonProps) {
  return (
    <button type="button" className={cx(styles.hit, className)} {...props}>
      <span className={cx(styles.face, styles.back)}>{children}</span>
    </button>
  )
}
