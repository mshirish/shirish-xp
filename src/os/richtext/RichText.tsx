import { Fragment, type ReactNode } from "react"
import { parseRichText, type Segment } from "../../features/richtext/parse"

type LinkSegment = Extract<Segment, { type: "link" }>

interface RichTextProps {
  text: string
  /** Renders one link token. Return the label alone to show it as plain text. */
  renderLink: (link: LinkSegment) => ReactNode
}

/** Copy from `src/data` with `[label](kind:target)` tokens rendered by `renderLink`. */
export function RichText({ text, renderLink }: RichTextProps) {
  return parseRichText(text).map((segment, i) => (
    <Fragment key={i}>{segment.type === "text" ? segment.text : renderLink(segment)}</Fragment>
  ))
}
