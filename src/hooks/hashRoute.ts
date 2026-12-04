import { isAppId, type AppArgs, type AppId } from "../apps/appData"
import type { WindowsState } from "../store/windows"

/** A window a hash points at: `#/projects/devpilot` → `{ appId: "projects", args: { slug: "devpilot" } }`. */
export interface HashRoute {
  appId: AppId
  /** A hash only ever carries a slug (a project or a glossary term). */
  args?: { slug: string }
}

const SLUG = /^[a-z0-9][a-z0-9-]*$/

/**
 * Splits `#/<id>[/<slug>]` without checking the id. Null for anything else (empty, `#top`,
 * extra segments, a bad slug). Shared by the desktop and the phone, which know different ids.
 */
export function splitHash(hash: string): { id: string; slug?: string } | null {
  if (!hash.startsWith("#/")) return null
  const parts = hash.slice(2).replace(/\/+$/, "").split("/")
  if (parts.length > 2) return null
  const [id, slug] = parts
  if (!id) return null
  if (slug === undefined) return { id }
  return SLUG.test(slug) ? { id, slug } : null
}

/** Parses `#/<appId>[/<slug>]`. Anything else (empty, `#top`, unknown app, bad slug) is null. */
export function parseHash(hash: string): HashRoute | null {
  const parts = splitHash(hash)
  if (!parts || !isAppId(parts.id)) return null
  return parts.slug === undefined ? { appId: parts.id } : { appId: parts.id, args: { slug: parts.slug } }
}

/** The hash for a window: `#/<appId>`, plus `/<slug>` when its args carry one. */
export function formatHash(route: { appId: AppId; args?: AppArgs }): string {
  const slug = route.args && "slug" in route.args ? route.args.slug : undefined
  return slug ? `#/${route.appId}/${slug}` : `#/${route.appId}`
}

/**
 * What the address bar should show for this window state:
 * the active window's route, "" once the last window is closed,
 * or null (leave it alone) while windows exist but none is active (all minimized).
 */
export function hashForWindows(state: Pick<WindowsState, "windows" | "activeId">): string | null {
  if (state.windows.length === 0) return ""
  const active = state.windows.find((win) => win.id === state.activeId)
  return active ? formatHash(active) : null
}
