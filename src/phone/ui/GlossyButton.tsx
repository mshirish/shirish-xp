import type { ButtonHTMLAttributes, ReactNode } from "react"
import { cx } from "./cx"
import styles from "./GlossyButton.module.css"
import { NewTabLink } from "./NewTabLink"

type Variant = "blue" | "grey"

interface Common {
  variant?: Variant
  className?: string
  children: ReactNode
}

/** A big glossy button: blue for the main action (Live demo), grey for the others (View code). */
export function GlossyButton({
  variant = "grey",
  className,
  children,
  ...props
}: Common & Omit<ButtonHTMLAttributes<HTMLButtonElement>, keyof Common>) {
  return (
    <button type="button" className={cx(styles.button, styles[variant], className)} {...props}>
      {children}
    </button>
  )
}

/** The same look as a link that opens a new tab. */
export function GlossyLink({ variant = "grey", className, children, href }: Common & { href: string }) {
  return (
    <NewTabLink href={href} className={cx(styles.button, styles[variant], className)}>
      {children}
    </NewTabLink>
  )
}
