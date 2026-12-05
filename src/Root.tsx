import { lazy, Suspense, useEffect, useState } from "react"
import { useNarrowViewport } from "./hooks/useViewport"
import { currentVersion, versionOverride } from "./hooks/version"
import { PlainSite } from "./plain/PlainSite"
import styles from "./Root.module.css"

// Each shell is its own chunk, so a visitor downloads only the one they get.
const Desktop = lazy(() => import("./App"))
const Phone = lazy(() => import("./phone/PhoneRoot"))

/**
 * Picks the version once per load (docs/phone.md → "Which version"): `?view=` override,
 * touch screens under 1024px on the short side get the phone, otherwise the desktop at
 * ≥ 900px and PlainSite below. A phone stays a phone; desktop and PlainSite follow the width.
 */
export function Root() {
  const [version] = useState(currentVersion)
  const [forced] = useState(() => versionOverride(window.location.search))

  if (version === "phone") {
    return (
      <Suspense fallback={null}>
        <Phone />
      </Suspense>
    )
  }
  if (forced === "plain") return <PlainSite />
  return <DesktopOrPlain alwaysDesktop={forced === "desktop"} />
}

/**
 * Below 900px wide the OS doesn't fit, so PlainSite renders instead.
 * The OS only starts once the viewport is wide enough; after that it stays mounted
 * (hidden) when the window narrows, so resizing back doesn't log the visitor out.
 */
function DesktopOrPlain({ alwaysDesktop }: { alwaysDesktop: boolean }) {
  const narrow = useNarrowViewport() && !alwaysDesktop
  const [osStarted, setOsStarted] = useState(!narrow)
  if (!narrow && !osStarted) setOsStarted(true)

  // The OS is a fixed, unscrollable screen; PlainSite scrolls like a normal page.
  useEffect(() => {
    document.documentElement.toggleAttribute("data-os", !narrow)
  }, [narrow])

  return (
    <>
      {narrow && <PlainSite />}
      {osStarted && (
        <div className={styles.os} hidden={narrow}>
          <Suspense fallback={null}>
            <Desktop />
          </Suspense>
        </div>
      )}
    </>
  )
}
