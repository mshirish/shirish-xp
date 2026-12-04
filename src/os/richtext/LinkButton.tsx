import type { ButtonHTMLAttributes } from "react"
import styles from "./LinkButton.module.css"
import { cx } from "../cx"

/** A `<button>` styled as an XP link (#0033CC, underline on hover, dotted focus ring). */
export function LinkButton({ className, ...props }: ButtonHTMLAttributes<HTMLButtonElement>) {
  return <button type="button" className={cx(styles.link, className)} {...props} />
}
