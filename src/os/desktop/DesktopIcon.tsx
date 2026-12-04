import { useRef } from "react"
import type { AnyAppDef } from "../../apps/registry"
import styles from "./DesktopIcon.module.css"

interface DesktopIconProps {
  app: AnyAppDef
  selected: boolean
  onSelect: () => void
  onOpen: () => void
}

/**
 * Mouse: click selects, double-click opens.
 * Touch / pen: one tap opens. Keyboard: Enter (or Space) opens.
 */
export function DesktopIcon({ app, selected, onSelect, onOpen }: DesktopIconProps) {
  const pointerType = useRef<string>("mouse")
  const Icon = app.icon

  return (
    <button
      type="button"
      className={styles.icon}
      data-selected={selected || undefined}
      data-desktop-icon
      onPointerDown={(e) => {
        pointerType.current = e.pointerType
      }}
      onClick={(e) => {
        // detail 0 = keyboard activation; touch and pen open on a single tap.
        if (e.detail === 0 || pointerType.current !== "mouse") onOpen()
        else onSelect()
      }}
      onDoubleClick={onOpen}
      onFocus={onSelect}
    >
      <span className={styles.art}>
        <Icon size={32} />
      </span>
      <span className={styles.label}>{app.title}</span>
    </button>
  )
}
