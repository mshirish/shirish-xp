import { useSyncExternalStore } from "react"
import { DESKTOP_MIN_WIDTH } from "./version"

/** Below DESKTOP_MIN_WIDTH the OS doesn't fit; PlainSite renders instead (CLAUDE.md → Small screens). */
const NARROW_QUERY = `(max-width: ${DESKTOP_MIN_WIDTH - 0.02}px)`

function subscribe(onChange: () => void) {
  const mql = window.matchMedia(NARROW_QUERY)
  mql.addEventListener("change", onChange)
  return () => mql.removeEventListener("change", onChange)
}

/** True when the viewport is narrower than the OS needs. The prerender (no window) counts as narrow. */
export function useNarrowViewport(): boolean {
  return useSyncExternalStore(
    subscribe,
    () => window.matchMedia(NARROW_QUERY).matches,
    () => true,
  )
}
