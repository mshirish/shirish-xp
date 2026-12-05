import type { TileColours } from "../../icons/about/SettingsTile"

/**
 * The monogram tiles' colours, in order. Each one keeps white bold text at ≥ 4.5:1 at the top
 * (lightest) end of its gradient.
 */
export const MONOGRAM_PALETTE: readonly TileColours[] = [
  { from: "#3470D6", to: "#1F52B0" }, // blue
  { from: "#2A8045", to: "#1C6B36" }, // green
  { from: "#C2452F", to: "#8F2C1C" }, // red
  { from: "#7A55C8", to: "#55339A" }, // purple
  { from: "#A95A0C", to: "#8A4708" }, // orange
  { from: "#2C7F8F", to: "#1B5C69" }, // teal
]

/**
 * Two letters for a place: the first letters of its first two words, ignoring anything in
 * brackets ("Islington College (London Metropolitan University)" → "IC"). One word: its first two.
 */
export function initialsOf(name: string): string {
  const words = name
    .replace(/\(.*?\)/g, " ")
    .split(/\s+/)
    .filter((w) => /^[\p{L}\p{N}]/u.test(w))
  if (words.length === 0) return ""
  if (words.length === 1) return words[0]!.slice(0, 2).toUpperCase()
  return (words[0]![0]! + words[1]![0]!).toUpperCase()
}

/**
 * A colour per distinct place, in the order they first appear, so the same company (two roles)
 * shares a colour and neighbours don't. Past the palette's end it starts again.
 */
export function monogramColours(names: readonly string[]): Map<string, TileColours> {
  const colours = new Map<string, TileColours>()
  for (const name of names) {
    if (!colours.has(name)) colours.set(name, MONOGRAM_PALETTE[colours.size % MONOGRAM_PALETTE.length]!)
  }
  return colours
}
