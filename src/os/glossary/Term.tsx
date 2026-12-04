import { useEffect, useId, useLayoutEffect, useRef, useState, type ReactNode } from "react"
import { createPortal } from "react-dom"
import type { GlossaryTerm } from "../../data/glossary"
import { findTerm, findTermById } from "../../features/glossary/match"
import { useWindowsStore } from "../../store/windows"
import styles from "./Term.module.css"
import { cx } from "../cx"

/** Hover delay before the tooltip shows, as XP tooltips did. */
const HOVER_DELAY_MS = 400
const GAP = 6

interface TermProps {
  entry: GlossaryTerm
  /** Defaults to the entry's term. */
  children?: ReactNode
  className?: string
}

/**
 * A glossary term with a definition tooltip (dotted underline). The tooltip shows after 400 ms
 * on hover and right away on keyboard focus; Esc hides it. Click or Enter opens the Glossary on
 * that term. On touch, the first tap shows the tooltip and a second tap opens the Glossary.
 * The tooltip is portalled to <body> so window scroll areas can't clip it.
 */
function Term({ entry, children, className }: TermProps) {
  const openApp = useWindowsStore((s) => s.open)
  const tipId = useId()
  const buttonRef = useRef<HTMLButtonElement>(null)
  const tipRef = useRef<HTMLSpanElement>(null)
  const timer = useRef<number | undefined>(undefined)
  const lastPointer = useRef<string>("")
  const [open, setOpen] = useState(false)
  const [pos, setPos] = useState<{ left: number; top: number } | null>(null)

  const clearTimer = () => window.clearTimeout(timer.current)
  const show = () => {
    clearTimer()
    setOpen(true)
  }
  const hide = () => {
    clearTimer()
    setOpen(false)
    setPos(null)
  }

  useEffect(() => clearTimer, [])

  // Below the term, flipped above when there's no room, kept inside the viewport.
  useLayoutEffect(() => {
    if (!open) return
    const button = buttonRef.current
    const tip = tipRef.current
    if (!button || !tip) return
    const b = button.getBoundingClientRect()
    const t = tip.getBoundingClientRect()
    const left = Math.min(Math.max(4, b.left), window.innerWidth - t.width - 4)
    const below = b.bottom + GAP
    const top = below + t.height > window.innerHeight - 4 ? b.top - GAP - t.height : below
    setPos({ left, top })
  }, [open])

  // While open: Esc hides it, and so does a tap or click elsewhere or scrolling the page under it.
  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") hide()
    }
    const onPointer = (e: PointerEvent) => {
      if (!buttonRef.current?.contains(e.target as Node)) hide()
    }
    document.addEventListener("keydown", onKey)
    document.addEventListener("pointerdown", onPointer)
    window.addEventListener("scroll", hide, true)
    return () => {
      document.removeEventListener("keydown", onKey)
      document.removeEventListener("pointerdown", onPointer)
      window.removeEventListener("scroll", hide, true)
    }
  }, [open])

  const onClick = () => {
    // First tap on a touch screen shows the definition; the second opens the Glossary.
    if (lastPointer.current === "touch" && !open) return show()
    hide()
    openApp("glossary", { slug: entry.id })
  }

  return (
    <>
      <button
        ref={buttonRef}
        type="button"
        className={cx(styles.term, className)}
        aria-describedby={tipId}
        onPointerDown={(e) => {
          lastPointer.current = e.pointerType
        }}
        onPointerEnter={(e) => {
          if (e.pointerType !== "mouse") return
          clearTimer()
          timer.current = window.setTimeout(show, HOVER_DELAY_MS)
        }}
        onPointerLeave={(e) => {
          if (e.pointerType === "mouse") hide()
        }}
        onFocus={(e) => {
          if (e.currentTarget.matches(":focus-visible")) show()
        }}
        onBlur={hide}
        onClick={onClick}
      >
        {children ?? entry.term}
      </button>
      {createPortal(
        <span
          ref={tipRef}
          id={tipId}
          role="tooltip"
          className={styles.tooltip}
          hidden={!open}
          style={pos ? { left: pos.left, top: pos.top } : { visibility: "hidden" }}
        >
          <strong>{entry.term}</strong> {entry.short}
        </span>,
        document.body,
      )}
    </>
  )
}

/** A `[label](term:<id>)` token: a Term when the id is in the glossary, else the label as plain text. */
export function TermToken({ id, label }: { id: string; label: string }) {
  const entry = findTermById(id)
  return entry ? <Term entry={entry}>{label}</Term> : <>{label}</>
}

/** A tech tag or skill name: a Term when it matches a glossary term or alias, else plain text. */
export function TermLabel({ name, className }: { name: string; className?: string }) {
  const entry = findTerm(name)
  return entry ? (
    <Term entry={entry} className={className}>
      {name}
    </Term>
  ) : (
    <>{name}</>
  )
}
