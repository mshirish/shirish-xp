import { useEffect, useRef, type KeyboardEvent } from "react"
import styles from "./ContextMenu.module.css"
import { cx } from "../../cx"

export interface ContextMenuItem {
  label: string
  onSelect: () => void
  /** The default action (what double-click does) is bold, as in XP. */
  isDefault?: boolean
  disabled?: boolean
}

interface ContextMenuProps {
  label: string
  /** Position inside the nearest positioned ancestor, in px. */
  x: number
  y: number
  items: ContextMenuItem[]
  /**
   * Called on Esc, Tab or an outside click (`restoreFocus` true: focus goes back to what
   * opened the menu), and after an item runs (false: the item decides where focus goes).
   */
  onClose: (restoreFocus: boolean) => void
}

/**
 * XP right-click menu. Opens with focus on the first item; Up/Down move, Enter runs,
 * Esc or an outside click closes (the caller returns focus to what opened it).
 */
export function ContextMenu({ label, x, y, items, onClose }: ContextMenuProps) {
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    ref.current?.querySelector<HTMLButtonElement>("button:not(:disabled)")?.focus()
    const onPointerDown = (e: PointerEvent) => {
      if (!ref.current?.contains(e.target as Node)) onClose(false)
    }
    // Capture, so a click that also selects something else still closes the menu first.
    document.addEventListener("pointerdown", onPointerDown, true)
    return () => document.removeEventListener("pointerdown", onPointerDown, true)
  }, [onClose])

  // Keep the menu inside its container.
  useEffect(() => {
    const el = ref.current
    const box = el?.offsetParent
    if (!el || !box) return
    el.style.left = `${Math.max(0, Math.min(x, box.clientWidth - el.offsetWidth - 2))}px`
    el.style.top = `${Math.max(0, Math.min(y, box.clientHeight - el.offsetHeight - 2))}px`
  }, [x, y])

  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    const buttons = Array.from(ref.current?.querySelectorAll<HTMLButtonElement>("button:not(:disabled)") ?? [])
    const i = buttons.indexOf(document.activeElement as HTMLButtonElement)
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault()
      const step = e.key === "ArrowDown" ? 1 : -1
      buttons[(i + step + buttons.length) % buttons.length]?.focus()
    } else if (e.key === "Home" || e.key === "End") {
      e.preventDefault()
      buttons[e.key === "Home" ? 0 : buttons.length - 1]?.focus()
    } else if (e.key === "Escape" || e.key === "Tab") {
      e.preventDefault()
      e.stopPropagation()
      onClose(true)
    }
  }

  return (
    <div
      ref={ref}
      role="menu"
      aria-label={label}
      className={styles.menu}
      style={{ left: x, top: y }}
      onKeyDown={onKeyDown}
      onContextMenu={(e) => e.preventDefault()}
      data-no-drag
    >
      {items.map((item) => (
        <button
          key={item.label}
          type="button"
          role="menuitem"
          className={cx(styles.item, item.isDefault && styles.default)}
          disabled={item.disabled}
          onClick={() => {
            onClose(false)
            item.onSelect()
          }}
        >
          {item.label}
        </button>
      ))}
    </div>
  )
}
