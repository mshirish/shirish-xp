import { TermToken } from "../../os/glossary/Term"
import { RichText } from "../../os/richtext/RichText"

/** Project copy with `[label](term:<id>)` tokens shown as glossary terms; other tokens show their label. */
export function Prose({ text }: { text: string }) {
  return (
    <RichText
      text={text}
      renderLink={(link) => (link.kind === "term" ? <TermToken id={link.target} label={link.label} /> : link.label)}
    />
  )
}
