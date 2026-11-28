import { useEffect, useState } from "react"
import { useWindowsStore } from "../store/windows"
import { hashForWindows, parseHash } from "./hashRoute"

/** Sets the hash without adding a history entry or firing `hashchange`. */
function replaceHash(hash: string) {
  const { pathname, search } = window.location
  if (window.location.hash === hash) return
  window.history.replaceState(window.history.state, "", `${pathname}${search}${hash}`)
}

/**
 * Hash deep links (CLAUDE.md → Flow step 6), used by the desktop:
 * - on mount, opens the window the hash points at (`#/projects/devpilot`);
 * - a hash typed into the address bar later opens that window too;
 * - opening or focusing a window writes its route to the hash; closing the last clears it.
 */
export function useHashRoute() {
  // Read once on first render, so StrictMode's effect re-run still sees the deep link.
  const [initialHash] = useState(() => window.location.hash)

  useEffect(() => {
    const openRoute = (hash: string) => {
      const route = parseHash(hash)
      if (route) useWindowsStore.getState().open(route.appId, route.args)
    }

    openRoute(initialHash)

    const sync = (state: Parameters<typeof hashForWindows>[0]) => {
      const hash = hashForWindows(state)
      if (hash !== null) replaceHash(hash)
    }
    sync(useWindowsStore.getState())
    const unsubscribe = useWindowsStore.subscribe(sync)

    const onHashChange = () => openRoute(window.location.hash)
    window.addEventListener("hashchange", onHashChange)

    return () => {
      unsubscribe()
      window.removeEventListener("hashchange", onHashChange)
      // Leaving the desktop (log off, shut down) closes every window.
      replaceHash("")
    }
  }, [initialHash])
}
