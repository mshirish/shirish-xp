import { isAppId, type AppArgs, type AppId } from "../apps/registry"
import type { WindowsState } from "../store/windows"

/** A window a hash points at: `#/projects/devpilot` → `{ appId: "projects", args: { slug: "devpilot" } }`. */
export interface HashRoute {
  appId: AppId
  /** A hash only ever carries a slug (a project or a glossary term). */
  args?: { slug: string }
}

const SLUG = /^[a-z0-9][a-z0-9-]*$/

/** Parses `#/<appId>[/<slug>]`. Anything else (empty, `#top`, unknown app, bad slug) is null. */
export function parseHash(hash: string): HashRoute | null {
  if (!hash.startsWith("#/")) return null
  const parts = hash.slice(2).replace(/\/+$/, "").split("/")
  if (parts.length > 2) return null
  const [appId, slug] = parts
  if (!appId || !isAppId(appId)) return null
  if (slug === undefined) return { appId }
  return SLUG.test(slug) ? { appId, args: { slug } } : null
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
