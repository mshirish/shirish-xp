import { createContext, useContext } from "react"
import type { PhoneAppId } from "../../apps/appData"

export interface NavInfo {
  app: PhoneAppId
  /** The app's first screen: its nav bar shows Home instead of a back button. */
  isRoot: boolean
}

/** Provided by NavStack around each screen. */
export const NavContext = createContext<NavInfo | null>(null)

/** Where a screen sits in its app's stack. Screen uses it to pick Home or back. */
export function useNav(): NavInfo {
  const nav = useContext(NavContext)
  if (!nav) throw new Error("useNav() outside a NavStack")
  return nav
}
