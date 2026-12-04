/** True for an http(s) URL, a page outside this site. `mailto:` and `#/` links open in place. */
export function isExternalHref(href: string): boolean {
  return /^https?:\/\//i.test(href)
}
