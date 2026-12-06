import { useEffect, useState } from "react"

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

/**
 * The version to show after the window changed: `next` only when it means another shell.
 * Desktop ↔ PlainSite isn't a switch (Root's DesktopOrPlain follows the width itself and keeps
 * the desktop session); phone ↔ either of them is.
 */
export function switchVersion(current: Version, next: Version): Version {
  return (current === "phone") === (next === "phone") ? current : next
}

/** How long the window must stay still before the version is checked again. */
export const SWITCH_DEBOUNCE_MS = 250

export interface LiveVersion {
  version: Version
  /** How many times it has switched since the page loaded (0 = the first version). */
  switches: number
  /** The hash route when it last switched, for the new version to open. */
  hash: string
}

/**
 * The version, kept live: when `(pointer: coarse)` or the viewport size changes (resizing the
 * window, DevTools device mode), the rule runs again 250ms after the last change and switches
 * if the shell changed. `?view=` forces a version and turns this off.
 */
export function useVersion(): LiveVersion {
  const [state, setState] = useState<LiveVersion>(() => ({ version: currentVersion(), switches: 0, hash: "" }))

  useEffect(() => {
    if (versionOverride(window.location.search)) return
    let timer: ReturnType<typeof setTimeout> | undefined
    const check = () => {
      clearTimeout(timer)
      timer = setTimeout(() => {
        setState((s) => {
          const version = switchVersion(s.version, currentVersion())
          return version === s.version ? s : { version, switches: s.switches + 1, hash: window.location.hash }
        })
      }, SWITCH_DEBOUNCE_MS)
    }
    const coarse = window.matchMedia("(pointer: coarse)")
    coarse.addEventListener("change", check)
    window.addEventListener("resize", check)
    return () => {
      clearTimeout(timer)
      coarse.removeEventListener("change", check)
      window.removeEventListener("resize", check)
    }
  }, [])

  return state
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
