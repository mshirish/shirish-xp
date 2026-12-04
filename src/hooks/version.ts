/** Which site a visitor gets (docs/phone.md → "Which version"). */
export type Version = "desktop" | "phone" | "plain"

/** Touch screens whose shorter side is under this get the phone (tablets too). */
const PHONE_MAX_SHORT_SIDE = 1024

/** Below this width the desktop doesn't fit; PlainSite renders instead. */
export const DESKTOP_MIN_WIDTH = 900

const VERSIONS: readonly Version[] = ["desktop", "phone", "plain"]

/** `?view=desktop|phone|plain` forces a version (for testing and sharing; not persisted). */
export function versionOverride(search: string): Version | null {
  const view = new URLSearchParams(search).get("view")
  return VERSIONS.find((v) => v === view) ?? null
}

export interface VersionEnv {
  search: string
  /** `(pointer: coarse)` matches: the main pointer is a finger. */
  coarsePointer: boolean
  screen: { width: number; height: number }
  viewportWidth: number
}

/**
 * 1. `?view=` wins. 2. A touch device with a short side under 1024px → phone.
 * 3. A viewport at least 900px wide → desktop. 4. Otherwise PlainSite.
 */
export function pickVersion(env: VersionEnv): Version {
  const forced = versionOverride(env.search)
  if (forced) return forced
  if (env.coarsePointer && Math.min(env.screen.width, env.screen.height) < PHONE_MAX_SHORT_SIDE) return "phone"
  return env.viewportWidth >= DESKTOP_MIN_WIDTH ? "desktop" : "plain"
}

/** The browser's answer. Without a window (the prerender) it's PlainSite. */
export function currentVersion(): Version {
  if (typeof window === "undefined") return "plain"
  return pickVersion({
    search: window.location.search,
    coarsePointer: window.matchMedia?.("(pointer: coarse)").matches ?? false,
    screen: { width: window.screen.width, height: window.screen.height },
    viewportWidth: window.innerWidth,
  })
}
