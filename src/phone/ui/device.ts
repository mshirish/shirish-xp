import { createContext, useContext } from "react"

/**
 * The phone column element. Overlays that aren't native dialogs (Popover) render into it,
 * so they stay inside the 430px column on wide screens and position in its coordinates.
 */
export const DeviceContext = createContext<HTMLElement | null>(null)

export function useDevice(): HTMLElement | null {
  return useContext(DeviceContext)
}
