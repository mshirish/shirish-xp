import { useEffect, useRef, useState, type KeyboardEvent as ReactKeyboardEvent, type RefObject } from "react"
import { apps, appsById, type AppDef, type AppId } from "../../apps/registry"
import { ArrowIcon } from "../../assets/icons/ArrowIcon"
import { AvatarPlaceholder } from "../../assets/icons/AvatarPlaceholder"
import { LogOffIcon } from "../../assets/icons/LogOffIcon"
import { ShutDownIcon } from "../../assets/icons/ShutDownIcon"
import { links } from "../../data/links"
import { site } from "../../data/site"
import { useOsStore } from "../../store/os"
import { useWindowsStore } from "../../store/windows"
import { playSound } from "../sound/useSound"
import { AllProgramsFlyout } from "./AllProgramsFlyout"
import styles from "./StartMenu.module.css"

/** Recent items in the order CLAUDE.md → Flow 5 lists them. */
const RECENT_ORDER: AppId[] = ["about", "cmd", "resume"]
/** Apps under the links in the right column. */
const RIGHT_APPS: AppId[] = ["pictures", "about", "resume", "glossary"]

const MAIN_ITEMS = "[data-main] [role=menuitem]"
const FLYOUT_ITEMS = "[data-flyout] [role=menuitem]"

interface StartMenuProps {
  /** Close the menu; `focusStart` returns keyboard focus to the Start button. */
  onClose: (focusStart: boolean) => void
  startButtonRef: RefObject<HTMLButtonElement | null>
}

export function StartMenu({ onClose, startButtonRef }: StartMenuProps) {
  const openApp = useWindowsStore((s) => s.open)
  const logOff = useOsStore((s) => s.logOff)
  const shutDown = useOsStore((s) => s.shutDown)
  const menuRef = useRef<HTMLDivElement>(null)
  const allProgramsRef = useRef<HTMLButtonElement>(null)
  const [flyout, setFlyout] = useState(false)
  /** Set when the flyout is opened from the keyboard, so its first item gets focus. */
  const focusFlyout = useRef(false)

  const query = (selector: string) => Array.from(menuRef.current?.querySelectorAll<HTMLElement>(selector) ?? [])

  const moveFocus = (selector: string, delta: number) => {
    const list = query(selector)
    if (list.length === 0) return
    const i = list.indexOf(document.activeElement as HTMLElement)
    const next = i === -1 ? (delta > 0 ? 0 : list.length - 1) : (i + delta + list.length) % list.length
    list[next]?.focus()
  }

  // Focus the first item when the menu opens.
  useEffect(() => {
    query(MAIN_ITEMS)[0]?.focus()
  }, [])

  // After the flyout opens from the keyboard, focus its first item.
  useEffect(() => {
    if (flyout && focusFlyout.current) {
      focusFlyout.current = false
      query(FLYOUT_ITEMS)[0]?.focus()
    }
  }, [flyout])

  // Outside click and Esc close the menu.
  useEffect(() => {
    const onPointerDown = (e: PointerEvent) => {
      const target = e.target as Node
      if (menuRef.current?.contains(target) || startButtonRef.current?.contains(target)) return
      onClose(false)
    }
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return
      e.preventDefault()
      const inFlyout = (document.activeElement as HTMLElement | null)?.closest("[data-flyout]")
      if (inFlyout) {
        setFlyout(false)
        allProgramsRef.current?.focus()
      } else {
        onClose(true)
      }
    }
    document.addEventListener("pointerdown", onPointerDown, true)
    document.addEventListener("keydown", onKeyDown)
    return () => {
      document.removeEventListener("pointerdown", onPointerDown, true)
      document.removeEventListener("keydown", onKeyDown)
    }
  }, [onClose, startButtonRef])

  const onKeyDown = (e: ReactKeyboardEvent) => {
    const target = e.target as HTMLElement
    const inFlyout = !!target.closest("[data-flyout]")
    switch (e.key) {
      case "ArrowDown":
      case "ArrowUp":
        e.preventDefault()
        moveFocus(inFlyout ? FLYOUT_ITEMS : MAIN_ITEMS, e.key === "ArrowDown" ? 1 : -1)
        break
      case "ArrowRight":
        if (target === allProgramsRef.current) {
          e.preventDefault()
          focusFlyout.current = true
          setFlyout(true)
        }
        break
      case "ArrowLeft":
        if (inFlyout) {
          e.preventDefault()
          setFlyout(false)
          allProgramsRef.current?.focus()
        }
        break
      case "Home":
      case "End": {
        e.preventDefault()
        const list = query(inFlyout ? FLYOUT_ITEMS : MAIN_ITEMS)
        list[e.key === "Home" ? 0 : list.length - 1]?.focus()
        break
      }
    }
  }

  const launch = (id: AppId) => {
    onClose(false)
    openApp(id)
  }

  const closeFlyout = () => setFlyout(false)

  const pinned = apps.filter((app) => app.startMenu === "pinned")
  const recent = apps
    .filter((app) => app.startMenu === "recent")
    .sort((a, b) => RECENT_ORDER.indexOf(a.id) - RECENT_ORDER.indexOf(b.id))

  return (
    <div ref={menuRef} className={styles.menu} role="menu" aria-label="Start menu" onKeyDown={onKeyDown}>
      <header className={styles.header}>
        <span className={styles.avatar}>
          <AvatarPlaceholder size={48} />
        </span>
        <span className={styles.userName}>{site.name}</span>
      </header>
      <div className={styles.accent} aria-hidden="true" />

      <div className={styles.columns}>
        <div className={styles.left} data-main>
          {pinned.map((app) => (
            <AppItem
              key={app.id}
              app={app}
              subtitle={site.startMenu[app.id as keyof typeof site.startMenu]}
              onLaunch={launch}
              onHover={closeFlyout}
            />
          ))}
          <div className={styles.separator} role="separator" />
          {recent.map((app) => (
            <AppItem key={app.id} app={app} onLaunch={launch} onHover={closeFlyout} />
          ))}
          <div className={styles.spacer} />
          <div className={styles.separator} role="separator" />
          <button
            ref={allProgramsRef}
            type="button"
            role="menuitem"
            className={styles.allPrograms}
            aria-haspopup="menu"
            aria-expanded={flyout}
            data-open={flyout || undefined}
            onClick={(e) => {
              // Keyboard activation (detail 0) moves focus into the flyout.
              focusFlyout.current = e.detail === 0
              setFlyout((v) => !v)
            }}
            onMouseEnter={() => setFlyout(true)}
          >
            All Programs
            <ArrowIcon size={20} />
          </button>
        </div>

        <div className={styles.right} data-main>
          {links.map((link) => {
            const Icon = link.icon
            const external = !link.href.startsWith("mailto:")
            return (
              <a
                key={link.id}
                role="menuitem"
                className={styles.rightItem}
                href={link.href}
                target={external ? "_blank" : undefined}
                rel={external ? "noopener noreferrer" : undefined}
                onClick={() => onClose(false)}
                onMouseEnter={closeFlyout}
              >
                <Icon size={22} color={link.color} aria-hidden="true" className={styles.brandIcon} />
                {link.label}
              </a>
            )
          })}
          <div className={styles.separatorRight} role="separator" />
          {RIGHT_APPS.map((id) => {
            const app = appsById[id]
            const Icon = app.icon
            return (
              <button
                key={id}
                type="button"
                role="menuitem"
                className={styles.rightItem}
                onClick={() => launch(id)}
                onMouseEnter={closeFlyout}
              >
                <Icon size={24} />
                {app.title}
              </button>
            )
          })}
        </div>
      </div>

      <footer className={styles.footer} data-main>
        <button
          type="button"
          role="menuitem"
          className={styles.footerButton}
          onClick={() => {
            onClose(false)
            logOff()
          }}
          onMouseEnter={closeFlyout}
        >
          <LogOffIcon size={24} />
          Log Off
        </button>
        <button
          type="button"
          role="menuitem"
          className={styles.footerButton}
          onClick={() => {
            playSound("shutdown")
            onClose(false)
            shutDown()
          }}
          onMouseEnter={closeFlyout}
        >
          <ShutDownIcon size={24} />
          Shut Down
        </button>
      </footer>

      {flyout && <AllProgramsFlyout onLaunch={launch} onLink={() => onClose(false)} />}
    </div>
  )
}

interface AppItemProps {
  app: AppDef
  subtitle?: string
  onLaunch: (id: AppId) => void
  onHover: () => void
}

function AppItem({ app, subtitle, onLaunch, onHover }: AppItemProps) {
  const Icon = app.icon
  return (
    <button
      type="button"
      role="menuitem"
      className={styles.leftItem}
      onClick={() => onLaunch(app.id)}
      onMouseEnter={onHover}
    >
      <Icon size={32} />
      <span className={styles.leftText}>
        <span className={subtitle ? styles.pinnedTitle : undefined}>{app.title}</span>
        {subtitle && <span className={styles.subtitle}>{subtitle}</span>}
      </span>
    </button>
  )
}
