/** The public site URL from VITE_SITE_URL, without a trailing slash; "" when unset (dev, e2e). */
export const siteUrl: string = (import.meta.env.VITE_SITE_URL ?? "").replace(/\/+$/, "")

/** The URL to show or copy: the configured site, else the page's own origin. */
export function shareUrl(origin: string): string {
  return `${siteUrl || origin}/`
}
