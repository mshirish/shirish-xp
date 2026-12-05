import { isPhoneAppId, type PhoneAppId } from "../../apps/appData"
import { splitHash } from "../../hooks/hashRoute"

/** A phone screen a hash points at: `#/projects/devpilot` → `{ app: "projects", slug: "devpilot" }`. */
export interface PhoneRoute {
  app: PhoneAppId
  /** A project or a glossary term. */
  slug?: string
}

/** Apps whose hash can carry a slug (a detail screen), as on the desktop. */
const SLUG_APPS: ReadonlySet<PhoneAppId> = new Set(["projects", "glossary"])

/** True for apps whose detail screens show in the hash. Others (a photo in Photos) don't. */
export const takesSlug = (app: PhoneAppId) => SLUG_APPS.has(app)

/**
 * Parses the same hashes as the desktop (`#/<app>[/<slug>]`), plus the phone-only `#/calculator`.
 * Desktop-only apps (`#/cmd`) and anything malformed are null. A slug on an app without detail
 * screens is dropped.
 */
export function parsePhoneHash(hash: string): PhoneRoute | null {
  const parts = splitHash(hash)
  if (!parts || !isPhoneAppId(parts.id)) return null
  return parts.slug && SLUG_APPS.has(parts.id) ? { app: parts.id, slug: parts.slug } : { app: parts.id }
}

/** The hash for a route, or "" for the home screen. */
export function formatPhoneHash(route: PhoneRoute | null): string {
  if (!route) return ""
  return route.slug ? `#/${route.app}/${route.slug}` : `#/${route.app}`
}
