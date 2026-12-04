import { useEffect, useRef, type ComponentType, type MouseEvent } from "react"
import { phoneApps, type PhoneAppData } from "../../apps/appData"
import { links } from "../../data/links"
import { site } from "../../data/site"
import { phoneAppUi } from "../apps"
import { CodeIcon, ProfileCardIcon } from "../icons/icons"
import { usePhoneStore } from "../store/phone"
import { NewTabLink } from "../ui/NewTabLink"
import { Dock } from "./Dock"
import styles from "./HomeScreen.module.css"

/** GitHub and LinkedIn sit on the home screen grid after the apps; they open links.ts URLs. */
const LINK_ICONS: Partial<Record<(typeof links)[number]["id"], ComponentType>> = {
  github: CodeIcon,
  linkedin: ProfileCardIcon,
}
const homeLinks = links.flatMap((link) => {
  const icon = LINK_ICONS[link.id]
  return icon ? [{ ...link, icon }] : []
})

const byOrder = (a: PhoneAppData, b: PhoneAppData) => a.order - b.order
const gridApps = phoneApps.filter((app) => app.place === "grid").sort(byOrder)
const dockApps = phoneApps.filter((app) => app.place === "dock").sort(byOrder)

/**
 * Wallpaper (drawn by PhoneRoot), a 4-column grid, and the glass dock. One page.
 * Coming back from an app puts focus on that app's icon; after unlocking, on the heading.
 */
export function HomeScreen({ covered }: { covered: boolean }) {
  const openRoute = usePhoneStore((s) => s.openRoute)
  const lastApp = usePhoneStore((s) => s.lastApp)
  const rootRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (covered) return
    const root = rootRef.current
    const target = lastApp ? root?.querySelector<HTMLElement>(`[data-app="${lastApp}"]`) : root?.querySelector("h1")
    target?.focus({ preventScroll: true })
  }, [covered, lastApp])

  /** Opens an app, zooming from the centre of its icon. */
  const open = (app: PhoneAppData) => (e: MouseEvent<HTMLButtonElement>) => {
    const area = rootRef.current?.getBoundingClientRect()
    const icon = e.currentTarget.querySelector("span")?.getBoundingClientRect()
    const origin =
      area && icon ? { x: icon.left + icon.width / 2 - area.left, y: icon.top + icon.height / 2 - area.top } : undefined
    openRoute({ app: app.id }, origin)
  }

  const appButton = (app: PhoneAppData) => {
    const Icon = phoneAppUi[app.id].icon
    return (
      <li key={app.id}>
        <button type="button" className={styles.item} data-app={app.id} onClick={open(app)}>
          <Icon />
          <span className={styles.label}>{app.label}</span>
        </button>
      </li>
    )
  }

  return (
    <div ref={rootRef} className={styles.home} inert={covered}>
      <h1 className="visually-hidden" tabIndex={-1}>
        {site.phone.homeHeading}
      </h1>
      <ul className={styles.grid}>
        {gridApps.map(appButton)}
        {homeLinks.map(({ id, label, href, icon: Icon }) => (
          <li key={id}>
            <NewTabLink href={href} className={styles.item}>
              <Icon />
              <span className={styles.label}>{label}</span>
            </NewTabLink>
          </li>
        ))}
      </ul>
      <Dock>{dockApps.map(appButton)}</Dock>
    </div>
  )
}
