import { useEffect } from "react"
import { currentRoute, usePhoneStore, type PhoneState } from "../store/phone"
import { formatPhoneHash, parsePhoneHash } from "./routes"

/** Sets the hash without adding a history entry or firing `hashchange`. */
function replaceHash(hash: string) {
  if (window.location.hash === hash) return
  const { pathname, search } = window.location
  window.history.replaceState(window.history.state, "", `${pathname}${search}${hash}`)
}

/**
 * Hash routes on the phone, the same as the desktop's (docs/phone.md → Navigation):
 * - a deep link waits on the lock screen (the store reads it), then opens after unlocking;
 * - once unlocked, the hash follows the open app and screen, and clears on the home screen;
 * - a hash typed in later opens that screen.
 */
export function usePhoneHash() {
  useEffect(() => {
    const sync = (state: PhoneState) => {
      if (!state.locked) replaceHash(formatPhoneHash(currentRoute(state)))
    }
    sync(usePhoneStore.getState())
    const unsubscribe = usePhoneStore.subscribe(sync)

    const onHashChange = () => {
      const route = parsePhoneHash(window.location.hash)
      if (route) usePhoneStore.getState().openRoute(route)
    }
    window.addEventListener("hashchange", onHashChange)
    return () => {
      unsubscribe()
      window.removeEventListener("hashchange", onHashChange)
    }
  }, [])
}
