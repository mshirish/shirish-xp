import type { MouseEvent } from "react"

/**
 * For hash links inside My Projects: a plain left click navigates inside the window
 * (so Back and Forward work); a modified click keeps the link's default (new tab).
 */
export function inWindowClick(e: MouseEvent, go: () => void) {
  if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
  e.preventDefault()
  go()
}
