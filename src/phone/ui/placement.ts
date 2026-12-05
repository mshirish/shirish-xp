export interface Rect {
  x: number
  y: number
  width: number
  height: number
}

export interface Size {
  width: number
  height: number
}

export interface Placement {
  x: number
  y: number
  side: "above" | "below"
  /** The arrow's centre, from the popover's left edge. */
  arrowX: number
}

/** Space kept between a popover and the edges of its area. */
export const EDGE = 8
/** Gap between the anchor and the popover, where the arrow sits. */
export const GAP = 10
/** The arrow never comes closer than this to a corner. */
const ARROW_INSET = 16

const clamp = (value: number, min: number, max: number) => Math.min(Math.max(value, min), Math.max(min, max))

/**
 * Where a popover goes for an anchor, all in the same coordinates (the phone column's).
 * Below the anchor if it fits, else above if that fits, else whichever side has more room.
 * Centred on the anchor, then pushed inside the edges; the arrow keeps pointing at the anchor.
 */
export function placePopover(anchor: Rect, size: Size, area: Size): Placement {
  const below = anchor.y + anchor.height + GAP
  const above = anchor.y - GAP - size.height
  const fitsBelow = below + size.height <= area.height - EDGE
  const fitsAbove = above >= EDGE
  const roomBelow = area.height - (anchor.y + anchor.height)
  const side = fitsBelow || (!fitsAbove && roomBelow >= anchor.y) ? "below" : "above"

  const centre = anchor.x + anchor.width / 2
  const x = clamp(centre - size.width / 2, EDGE, area.width - EDGE - size.width)
  const arrowX = clamp(centre - x, ARROW_INSET, size.width - ARROW_INSET)
  return { x, y: side === "below" ? below : above, side, arrowX }
}
