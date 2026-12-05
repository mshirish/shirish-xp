import type { AnchorHTMLAttributes } from "react"
import { site } from "../../data/site"

/**
 * A link that opens in a new tab, and says so to screen readers (CLAUDE.md → new-tab links).
 * The phone's own version: it never imports src/os.
 */
export function NewTabLink({ children, ...props }: AnchorHTMLAttributes<HTMLAnchorElement> & { href: string }) {
  return (
    <a target="_blank" rel="noopener noreferrer" {...props}>
      {children}
      <span className="visually-hidden"> {site.newTab}</span>
    </a>
  )
}
