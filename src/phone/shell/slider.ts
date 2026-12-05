/** Slide to unlock: the knob's travel, as pure functions so the rules are tested. */

/** Space between the knob and the track's edges. */
const KNOB_PAD = 4
/** Released within this many px of the end still counts as the end (fingers aren't exact). */
export const UNLOCK_SLACK = 6

/** How far the knob can travel inside the track. */
export function maxTravel(trackWidth: number, knobWidth: number, pad = KNOB_PAD): number {
  return Math.max(0, trackWidth - knobWidth - pad * 2)
}

/** The knob's offset for a drag that started at `startX` and is now at `x`. */
export function knobOffset(startX: number, x: number, max: number): number {
  return Math.min(Math.max(x - startX, 0), max)
}

/** Released here: unlock, or spring back? Only the end unlocks. */
export function reachedEnd(offset: number, max: number): boolean {
  return max > 0 && offset >= max - UNLOCK_SLACK
}

/** "slide to unlock" fades out as the knob covers it: gone by 60% of the way. */
export function hintOpacity(offset: number, max: number): number {
  if (max <= 0) return 1
  return Math.max(0, 1 - offset / (max * 0.6))
}
