import { useEffect, useState } from "react"
import App from "./App"
import { useNarrowViewport } from "./hooks/useViewport"
import { PlainSite } from "./plain/PlainSite"
import styles from "./Root.module.css"

/**
 * Below 900px wide the OS doesn't fit, so PlainSite renders instead.
 * The OS only starts once the viewport is wide enough; after that it stays mounted
 * (hidden) when the window narrows, so resizing back doesn't log the visitor out.
 */
export function Root() {
  const narrow = useNarrowViewport()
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
          <App />
        </div>
      )}
    </>
  )
}
