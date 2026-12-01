import type { ButtonHTMLAttributes } from "react"
import styles from "./LinkButton.module.css"

/** A `<button>` styled as an XP link (#0033CC, underline on hover, dotted focus ring). */
export function LinkButton({ className, ...props }: ButtonHTMLAttributes<HTMLButtonElement>) {
  return <button type="button" className={className ? `${styles.link} ${className}` : styles.link} {...props} />
}
