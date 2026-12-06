import { lazy, Suspense, useEffect, useState } from "react"
import { useNarrowViewport } from "./hooks/useViewport"
import { useVersion, versionOverride } from "./hooks/version"
import { PlainSite } from "./plain/PlainSite"
import styles from "./Root.module.css"

// Each shell is its own chunk, so a visitor downloads only the one they get.
const Desktop = lazy(() => import("./App"))
const Phone = lazy(() => import("./phone/PhoneRoot"))

/** Sets the hash without adding a history entry or firing `hashchange`. */
function replaceHash(hash: string) {
  if (window.location.hash === hash) return
  const { pathname, search } = window.location
  window.history.replaceState(window.history.state, "", `${pathname}${search}${hash}`)
}

/**
 * Picks the version (docs/phone.md → "Which version"): `?view=` override, touch screens under
 * 1024px on the short side get the phone, otherwise the desktop at ≥ 900px and PlainSite below.
 * It stays live: if the pointer or the window size changes (DevTools device mode, resizing), it
 * switches between the phone and the desktop without a reload. The new version starts at its
 * lock or login screen and then opens the hash route that was showing.
 */
export function Root() {
  const { version, switches, hash } = useVersion()
  const [forced] = useState(() => versionOverride(window.location.search))
  const resumed = switches > 0

  // The shell that's leaving may clear the hash as it unmounts (the desktop closes its windows),
  // so put back the route that was showing when the switch happened.
  useEffect(() => {
    if (switches > 0 && hash) replaceHash(hash)
  }, [switches, hash])

  if (version === "phone") {
    return (
      <Suspense fallback={null}>
        <Phone />
      </Suspense>
    )
  }
  if (forced === "plain") return <PlainSite />
  return <DesktopOrPlain alwaysDesktop={forced === "desktop"} resumed={resumed} />
}

/**
 * Below 900px wide the OS doesn't fit, so PlainSite renders instead.
 * The OS only starts once the viewport is wide enough; after that it stays mounted
 * (hidden) when the window narrows, so resizing back doesn't log the visitor out.
 */
function DesktopOrPlain({ alwaysDesktop, resumed }: { alwaysDesktop: boolean; resumed: boolean }) {
  const narrow = useNarrowViewport() && !alwaysDesktop
  const [osStarted, setOsStarted] = useState(!narrow)
  if (!narrow && !osStarted) setOsStarted(true)

  // The OS is a fixed, unscrollable screen; PlainSite scrolls like a normal page.
  useEffect(() => {
    document.documentElement.toggleAttribute("data-os", !narrow)
  }, [narrow])
  useEffect(() => () => document.documentElement.removeAttribute("data-os"), [])

  return (
    <>
      {narrow && <PlainSite />}
      {osStarted && (
        <div className={styles.os} hidden={narrow}>
          <Suspense fallback={null}>
            <Desktop resumed={resumed} />
          </Suspense>
        </div>
      )}
    </>
  )
}
