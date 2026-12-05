import { useState, type ReactNode } from "react"
import type { GlossaryTerm } from "../../data/glossary"
import { site } from "../../data/site"
import { findTerm, findTermById } from "../../features/glossary/match"
import { usePhoneStore } from "../store/phone"
import { Popover } from "../ui/Popover"
import styles from "./Content.module.css"

interface TermPopoverProps {
  term: GlossaryTerm
  anchor: HTMLElement
  onClose: () => void
}

/** The dark glossy bubble for a term: its name, short line, and "More" (the Glossary entry). */
export function TermPopover({ term, anchor, onClose }: TermPopoverProps) {
  const openRoute = usePhoneStore((s) => s.openRoute)
  return (
    <Popover anchor={anchor} label={term.term} onClose={onClose}>
      <strong className={styles.popTerm}>{term.term}</strong>
      <span className={styles.popShort}>{term.short}</span>
      <button
        type="button"
        className={styles.popMore}
        onClick={() => {
          onClose()
          openRoute({ app: "glossary", slug: term.id })
        }}
      >
        {site.phone.termMore}
      </button>
    </Popover>
  )
}

/** A small grey tech pill (project pages). A known glossary term opens its popover. */
export function TermPill({ name }: { name: string }) {
  const term = findTerm(name)
  const [anchor, setAnchor] = useState<HTMLElement | null>(null)
  if (!term) return <span className={styles.pill}>{name}</span>
  return (
    <>
      {/* A 44px-tall button (the tap target) around the 32px pill you see. */}
      <button
        type="button"
        className={styles.pillButton}
        aria-haspopup="dialog"
        aria-expanded={anchor !== null}
        onClick={(e) => setAnchor(anchor ? null : e.currentTarget)}
      >
        <span className={styles.pill}>{name}</span>
      </button>
      {anchor && <TermPopover term={term} anchor={anchor} onClose={() => setAnchor(null)} />}
    </>
  )
}

/** A marked word in copy (`[label](term:<id>)`): dotted underline, tap for the popover. */
export function TermWord({ id, children }: { id: string; children: ReactNode }) {
  const term = findTermById(id)
  const [anchor, setAnchor] = useState<HTMLElement | null>(null)
  if (!term) return <>{children}</>
  return (
    <>
      <button
        type="button"
        className={styles.term}
        aria-haspopup="dialog"
        aria-expanded={anchor !== null}
        onClick={(e) => setAnchor(anchor ? null : e.currentTarget)}
      >
        {children}
      </button>
      {anchor && <TermPopover term={term} anchor={anchor} onClose={() => setAnchor(null)} />}
    </>
  )
}
