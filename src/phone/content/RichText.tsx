import { isPhoneAppId } from "../../apps/appData"
import { parseRichText } from "../../features/richtext/parse"
import type { PhoneRoute } from "../nav/routes"
import { usePhoneStore } from "../store/phone"
import styles from "./Content.module.css"
import { TermWord } from "./Term"

/**
 * Copy from src/data with inline links (features/richtext): `term:` words get the glossary
 * popover, `project:` opens that project, `app:` opens a phone app. A link to a desktop-only
 * app stays plain text.
 */
export function RichText({ text }: { text: string }) {
  const openRoute = usePhoneStore((s) => s.openRoute)
  return (
    <>
      {parseRichText(text).map((segment, i) => {
        if (segment.type === "text") return segment.text
        const { kind, label, target } = segment
        if (kind === "term")
          return (
            <TermWord key={i} id={target}>
              {label}
            </TermWord>
          )
        const route: PhoneRoute | null =
          kind === "project" ? { app: "projects", slug: target } : isPhoneAppId(target) ? { app: target } : null
        if (!route) return label
        return (
          <button key={i} type="button" className={styles.inlineLink} onClick={() => openRoute(route)}>
            {label}
          </button>
        )
      })}
    </>
  )
}
