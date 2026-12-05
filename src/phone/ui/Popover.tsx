import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode } from "react"
import { createPortal } from "react-dom"
import { cx } from "./cx"
import { useDevice } from "./device"
import { placePopover, type Placement } from "./placement"
import styles from "./Popover.module.css"

interface PopoverProps {
  /** The element it points at (a tech pill, a marked word). Focus returns there on close. */
  anchor: HTMLElement
  /** Accessible name, e.g. the term. */
  label: string
  onClose: () => void
  children: ReactNode
}

/**
 * A small dark glossy bubble pointing at its anchor (glossary terms on the phone).
 * Non-modal: focus moves into it, Esc or a tap anywhere else closes it.
 */
export function Popover({ anchor, label, onClose, children }: PopoverProps) {
  const device = useDevice()
  const ref = useRef<HTMLDivElement>(null)
  const [place, setPlace] = useState<Placement | null>(null)
  const onCloseRef = useRef(onClose)
  useEffect(() => {
    onCloseRef.current = onClose
  })

  useLayoutEffect(() => {
    const el = ref.current
    if (!el) return
    const area = (device ?? document.documentElement).getBoundingClientRect()
    const a = anchor.getBoundingClientRect()
    setPlace(
      placePopover(
        { x: a.left - area.left, y: a.top - area.top, width: a.width, height: a.height },
        { width: el.offsetWidth, height: el.offsetHeight },
        { width: area.width, height: area.height },
      ),
    )
    el.focus({ preventScroll: true })
  }, [anchor, device])

  useEffect(() => {
    const close = (returnFocus: boolean) => {
      onCloseRef.current()
      if (returnFocus) anchor.focus({ preventScroll: true })
    }
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.stopPropagation()
        close(true)
      }
    }
    const onPointer = (e: PointerEvent) => {
      const target = e.target as Node
      if (!ref.current?.contains(target) && !anchor.contains(target)) close(false)
    }
    document.addEventListener("keydown", onKey, true)
    document.addEventListener("pointerdown", onPointer, true)
    return () => {
      document.removeEventListener("keydown", onKey, true)
      document.removeEventListener("pointerdown", onPointer, true)
    }
  }, [anchor])

  const style = (
    place
      ? { left: place.x, top: place.y, "--ph-arrow-x": `${place.arrowX}px` }
      : { left: 0, top: 0, visibility: "hidden" }
  ) as CSSProperties

  return createPortal(
    <div
      ref={ref}
      role="dialog"
      aria-label={label}
      tabIndex={-1}
      className={cx(styles.popover, place?.side === "above" ? styles.above : styles.below)}
      style={style}
    >
      {children}
    </div>,
    device ?? document.body,
  )
}
