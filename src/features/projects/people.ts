import type { Person } from "../../data/projects"

export type PeopleSegment = { text: string } | { name: string; href: string }

/**
 * Splits credit text so each linked person's name (full, or first name) is a link at its first
 * appearance. People without an href, and overlapping matches, stay plain text.
 */
export function linkPeople(text: string, people: readonly Person[]): PeopleSegment[] {
  const hits = people
    .filter((person): person is Person & { href: string } => Boolean(person.href))
    .map((person) => {
      const match = [person.name, person.name.split(" ")[0]!].find((n) => text.includes(n))
      return match ? { at: text.indexOf(match), match, href: person.href } : null
    })
    .filter((hit) => hit !== null)
    .sort((a, b) => a.at - b.at)

  const segments: PeopleSegment[] = []
  let cursor = 0
  for (const hit of hits) {
    if (hit.at < cursor) continue // overlapping match: keep the earlier one
    if (hit.at > cursor) segments.push({ text: text.slice(cursor, hit.at) })
    segments.push({ name: hit.match, href: hit.href })
    cursor = hit.at + hit.match.length
  }
  if (cursor < text.length) segments.push({ text: text.slice(cursor) })
  return segments
}

/** How names are joined in prose: "A", "A and B", "A, B and C". */
export function joinSeparator(index: number, count: number): string {
  if (index === 0) return ""
  return index === count - 1 ? " and " : ", "
}
