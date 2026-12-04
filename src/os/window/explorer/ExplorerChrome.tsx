import { useEffect, useRef, useState, type KeyboardEvent, type ReactNode } from "react"
import { BrandMark } from "../../brand/BrandMark"
import { ExternalLink } from "../../links/ExternalLink"
import styles from "./ExplorerChrome.module.css"

/* Explorer / browser window chrome shared by every Explorer-style app (About Me, My Projects, My Pictures, Glossary, My Resume, Contact Me). */

export interface MenuEntry {
  label: string
  onSelect: () => void
  disabled?: boolean
}

export interface MenuDef {
  label: string
  entries: MenuEntry[]
  disabled?: boolean
}

/** Menu bar with click-to-open dropdowns. Esc or an outside click closes; arrows move. */
export function MenuBar({ menus }: { menus: MenuDef[] }) {
  const [openIndex, setOpenIndex] = useState<number | null>(null)
  const barRef = useRef<HTMLDivElement>(null)
  /** Set when a dropdown opens from the keyboard, so its first entry gets focus. */
  const focusFirst = useRef(false)

  useEffect(() => {
    if (openIndex === null) return
    const onDown = (e: PointerEvent) => {
      if (!barRef.current?.contains(e.target as Node)) setOpenIndex(null)
    }
    document.addEventListener("pointerdown", onDown)
    return () => document.removeEventListener("pointerdown", onDown)
  }, [openIndex])

  useEffect(() => {
    if (openIndex !== null && focusFirst.current) {
      focusFirst.current = false
      barRef.current?.querySelector<HTMLElement>("[data-dropdown] [role=menuitem]:not(:disabled)")?.focus()
    }
  }, [openIndex])

  const topButtons = () => Array.from(barRef.current?.querySelectorAll<HTMLElement>("[data-top]") ?? [])

  const openFromKeyboard = (i: number) => {
    focusFirst.current = true
    setOpenIndex(i)
    topButtons()[i]?.focus()
  }

  const close = (refocus: number | null) => {
    setOpenIndex(null)
    if (refocus !== null) topButtons()[refocus]?.focus()
  }

  const onTopKey = (e: KeyboardEvent, i: number) => {
    const n = menus.length
    if (e.key === "ArrowRight") topButtons()[(i + 1) % n]?.focus()
    else if (e.key === "ArrowLeft") topButtons()[(i - 1 + n) % n]?.focus()
    else if (e.key === "ArrowDown" && !menus[i]?.disabled) openFromKeyboard(i)
    else return
    e.preventDefault()
  }

  const onDropdownKey = (e: KeyboardEvent, i: number) => {
    const items = Array.from(
      (e.currentTarget as HTMLElement).querySelectorAll<HTMLElement>("[role=menuitem]:not(:disabled)"),
    )
    const at = items.indexOf(document.activeElement as HTMLElement)
    const n = menus.length
    if (e.key === "ArrowDown") items[(at + 1) % items.length]?.focus()
    else if (e.key === "ArrowUp") items[(at - 1 + items.length) % items.length]?.focus()
    else if (e.key === "Escape") close(i)
    else if (e.key === "ArrowRight") openFromKeyboard(nextEnabled(menus, i, 1, n))
    else if (e.key === "ArrowLeft") openFromKeyboard(nextEnabled(menus, i, -1, n))
    else return
    e.preventDefault()
    e.stopPropagation()
  }

  return (
    <div className={styles.menuBar} data-no-drag>
      <div ref={barRef} role="menubar" className={styles.menus}>
        {menus.map((menu, i) => (
          <div key={menu.label} className={styles.menuSlot}>
            <button
              type="button"
              role="menuitem"
              data-top
              aria-haspopup="menu"
              aria-expanded={openIndex === i}
              aria-disabled={menu.disabled || undefined}
              className={styles.menuTop}
              data-open={openIndex === i || undefined}
              onClick={() => !menu.disabled && setOpenIndex(openIndex === i ? null : i)}
              onPointerEnter={() => openIndex !== null && !menu.disabled && setOpenIndex(i)}
              onKeyDown={(e) => onTopKey(e, i)}
            >
              {menu.label}
            </button>
            {openIndex === i && (
              <div
                role="menu"
                aria-label={menu.label}
                className={styles.dropdown}
                data-dropdown
                onKeyDown={(e) => onDropdownKey(e, i)}
              >
                {menu.entries.map((entry) => (
                  <button
                    key={entry.label}
                    type="button"
                    role="menuitem"
                    className={styles.dropdownItem}
                    disabled={entry.disabled}
                    onClick={() => {
                      setOpenIndex(null)
                      entry.onSelect()
                    }}
                  >
                    {entry.label}
                  </button>
                ))}
              </div>
            )}
          </div>
        ))}
      </div>
      <span className={styles.throbber}>
        <BrandMark size={22} />
      </span>
    </div>
  )
}

function nextEnabled(menus: MenuDef[], from: number, step: 1 | -1, n: number) {
  for (let k = 1; k <= n; k++) {
    const i = (from + step * k + n * k) % n
    if (!menus[i]?.disabled) return i
  }
  return from
}

export function Toolbar({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div role="toolbar" aria-label={label} className={styles.toolbar} data-no-drag>
      {children}
    </div>
  )
}

interface ToolbarButtonProps {
  icon: ReactNode
  label: string
  onClick?: () => void
  disabled?: boolean
  /** Hide the text label (it stays the accessible name). */
  iconOnly?: boolean
}

export function ToolbarButton({ icon, label, onClick, disabled, iconOnly }: ToolbarButtonProps) {
  return (
    <button
      type="button"
      className={styles.toolButton}
      onClick={onClick}
      disabled={disabled}
      aria-label={iconOnly ? label : undefined}
      title={iconOnly ? label : undefined}
    >
      {icon}
      {!iconOnly && <span>{label}</span>}
    </button>
  )
}

interface ToolbarLinkProps {
  icon: ReactNode
  label: string
  href: string
  /** Opens in a new tab (external sites, files). */
  newTab?: boolean
  /** Sets the `download` attribute with this file name. */
  download?: string
}

/** A toolbar item that is a real link (external page, file download). Looks like a ToolbarButton. */
export function ToolbarLink({ icon, label, href, newTab, download }: ToolbarLinkProps) {
  const content = (
    <>
      {icon}
      <span>{label}</span>
    </>
  )
  return newTab ? (
    <ExternalLink className={styles.toolButton} href={href} download={download}>
      {content}
    </ExternalLink>
  ) : (
    <a className={styles.toolButton} href={href} download={download}>
      {content}
    </a>
  )
}

export function ToolbarSeparator() {
  return <span className={styles.toolSeparator} aria-hidden="true" />
}

interface AddressBarProps {
  icon: ReactNode
  value: string
  /** Optional: makes the Go button work. Without it Go is disabled. */
  onGo?: () => void
}

/** "Address" label, a read-only field with the page icon, and Go. */
export function AddressBar({ icon, value, onGo }: AddressBarProps) {
  return (
    <div className={styles.addressBar} data-no-drag>
      <span className={styles.addressLabel}>Address</span>
      <div className={styles.addressField}>
        {icon}
        <input className={styles.addressValue} aria-label="Address" value={value} readOnly />
        <span className={styles.addressDrop} aria-hidden="true">
          <svg width="9" height="5" viewBox="0 0 9 5">
            <path d="M0 0 H9 L4.5 5 Z" fill="currentColor" />
          </svg>
        </span>
      </div>
      <button type="button" className={styles.goButton} onClick={onGo} disabled={!onGo}>
        <svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true" focusable="false">
          <rect x="0.5" y="0.5" width="17" height="17" rx="3" fill="#2FA84F" stroke="#1C7A35" />
          <path
            d="M4 9 H13 M9.5 5.5 L13 9 L9.5 12.5"
            fill="none"
            stroke="#fff"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
        Go
      </button>
    </div>
  )
}

/** Status bar. `aside` adds a narrow second panel on the right (e.g. a character count). */
export function StatusBar({ children, aside }: { children: ReactNode; aside?: ReactNode }) {
  return (
    <div className={styles.statusBar}>
      <span className={styles.statusPanel} role="status">
        {children}
      </span>
      {aside !== undefined && <span className={styles.statusAside}>{aside}</span>}
    </div>
  )
}
