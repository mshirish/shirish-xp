import type { AnchorHTMLAttributes, ReactNode } from "react"
import { site } from "../../data/site"
import { isExternalHref } from "./isExternalHref"

interface LinkProps extends Omit<AnchorHTMLAttributes<HTMLAnchorElement>, "href" | "target" | "rel"> {
  href: string
  /** A decorative ↗ after the text. For page content only, not menus or task panes. */
  arrow?: boolean
  children: ReactNode
}

/** A link that opens in a new tab. Screen readers hear "(opens in a new tab)". */
export function ExternalLink({ href, arrow = false, children, ...rest }: LinkProps) {
  return (
    <a href={href} target="_blank" rel="noopener noreferrer" {...rest}>
      {children}
      {arrow && (
        <>
          {" "}
          <span aria-hidden="true">↗</span>
        </>
      )}
      <span className="visually-hidden"> {site.newTab}</span>
    </a>
  )
}

/** A link whose target comes from data: external URLs open in a new tab, anything else in place. */
export function Link({ href, arrow, children, ...rest }: LinkProps) {
  if (isExternalHref(href)) {
    return (
      <ExternalLink href={href} arrow={arrow} {...rest}>
        {children}
      </ExternalLink>
    )
  }
  return (
    <a href={href} {...rest}>
      {children}
    </a>
  )
}
