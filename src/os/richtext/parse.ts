/**
 * Inline links inside copy from `src/data`, without a Markdown dependency.
 *
 *   "Open [My Projects](app:projects) or read about [CartTweak](project:carttweak)."
 *
 * `project:<slug>` opens a project page, `app:<id>` opens an app, `term:<id>` marks a glossary
 * term (src/data/glossary.ts) with a hover definition. Anything else that looks
 * like a token (unknown kind, empty label) stays as plain text, exactly as written.
 */

export type LinkKind = "project" | "app" | "term"

export type Segment =
  | { type: "text"; text: string }
  | { type: "link"; label: string; kind: LinkKind; target: string }

const TOKEN = /\[([^\]]+)\]\(([a-z]+):([a-z0-9-]+)\)/g
const KINDS: readonly LinkKind[] = ["project", "app", "term"]
const isLinkKind = (kind: string): kind is LinkKind => (KINDS as readonly string[]).includes(kind)

export function parseRichText(input: string): Segment[] {
  const segments: Segment[] = []
  let text = ""
  let last = 0

  for (const match of input.matchAll(TOKEN)) {
    const [raw, label = "", kind = "", target = ""] = match
    if (!isLinkKind(kind)) continue // left in place, joins the surrounding text
    text += input.slice(last, match.index)
    if (text) segments.push({ type: "text", text })
    text = ""
    segments.push({ type: "link", label, kind, target })
    last = match.index + raw.length
  }

  text += input.slice(last)
  if (text) segments.push({ type: "text", text })
  return segments
}

/** The copy with tokens replaced by their labels, for places that only take plain text. */
export function plainText(input: string): string {
  return parseRichText(input)
    .map((s) => (s.type === "text" ? s.text : s.label))
    .join("")
}
