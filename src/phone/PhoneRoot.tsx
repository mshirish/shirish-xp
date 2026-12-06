import "./styles/phone.css"
import { Suspense, useEffect, useState, type AnimationEvent, type CSSProperties } from "react"
import type { PhoneAppId } from "../apps/appData"
import { useReducedMotion } from "../hooks/useReducedMotion"
import { phoneAppUi } from "./apps"
import { usePhoneHash } from "./nav/usePhoneHash"
import styles from "./PhoneRoot.module.css"
import { formatTime } from "./shell/clock"
import { HomeScreen } from "./shell/HomeScreen"
import { LockScreen } from "./shell/LockScreen"
import { PromoBanner } from "./shell/PromoBanner"
import { useNow } from "./shell/useNow"
import { Wallpaper } from "./shell/Wallpaper"
import { usePhoneStore, type Origin } from "./store/phone"
import { cx } from "./ui/cx"
import { DeviceContext } from "./ui/device"
import { StatusBar } from "./ui/StatusBar"

/** The open app's layer; it stays a moment after Home to zoom back down to its icon. */
interface Layer {
  app: PhoneAppId
  closing: boolean
}

/**
 * The phone version (Shirish OS), lazy-loaded by Root. A portrait column up to 430px wide,
 * 100dvh tall, centred on black on wider screens. Lock screen → home screen → apps.
 */
export default function PhoneRoot() {
  // Every visit to the phone starts at the lock screen, with the current hash as the deep link
  // (also after a switch from the desktop mid-visit). Runs before anything reads the store.
  useState(() => usePhoneStore.getState().restart(window.location.hash))
  const [device, setDevice] = useState<HTMLElement | null>(null)
  const locked = usePhoneStore((s) => s.locked)
  const app = usePhoneStore((s) => s.app)
  const origin = usePhoneStore((s) => s.origin)
  const wallpaperId = usePhoneStore((s) => s.wallpaperId)
  const reduced = useReducedMotion()
  const now = useNow()
  usePhoneHash()

  useEffect(() => {
    const root = document.documentElement
    root.setAttribute("data-phone", "")
    const theme = document.querySelector<HTMLMetaElement>('meta[name="theme-color"]')
    const before = theme?.content
    if (theme) theme.content = "#000000"
    return () => {
      root.removeAttribute("data-phone")
      if (theme && before) theme.content = before
    }
  }, [])

  // Keep the layer while it zooms out (React's "adjust state while rendering").
  const [layer, setLayer] = useState<Layer | null>(null)
  if (app && (layer?.app !== app || layer.closing)) setLayer({ app, closing: false })
  if (!app && layer && !layer.closing) setLayer(reduced ? null : { ...layer, closing: true })

  const onLayerAnimationEnd = (e: AnimationEvent) => {
    if (e.target === e.currentTarget && layer?.closing) setLayer(null)
  }

  return (
    <div className={styles.stage}>
      {/* The phone column is the page's main landmark; popovers render into it too. */}
      <main ref={setDevice} className={styles.device} data-testid="phone">
        <DeviceContext.Provider value={device}>
          <Wallpaper id={wallpaperId} />
          <StatusBar
            variant={locked || !layer || layer.closing ? "glass" : "solid"}
            center={locked ? "lock" : "time"}
            time={formatTime(now)}
          />
          <div className={styles.content}>
            {locked ? (
              <LockScreen now={now} />
            ) : (
              <>
                <HomeScreen covered={layer !== null} />
                {layer && (
                  // Keyed by app: a jump between apps (a term's "More" opens the Glossary) starts fresh.
                  <AppLayer
                    key={layer.app}
                    layer={layer}
                    origin={origin}
                    reduced={reduced}
                    onAnimationEnd={onLayerAnimationEnd}
                  />
                )}
              </>
            )}
          </div>
          {/* Promotes the desktop version once per session, ~1.5s after unlocking. */}
          {!locked && <PromoBanner />}
        </DeviceContext.Provider>
      </main>
    </div>
  )
}

interface AppLayerProps {
  layer: Layer
  origin: Origin | null
  reduced: boolean
  onAnimationEnd: (e: AnimationEvent) => void
}

/** Zooms out of the app's icon when opened, back into it on Home. A fade under reduced motion. */
function AppLayer({ layer, origin, reduced, onAnimationEnd }: AppLayerProps) {
  const App = phoneAppUi[layer.app].screen
  const style = {
    "--ph-origin-x": origin ? `${origin.x}px` : "50%",
    "--ph-origin-y": origin ? `${origin.y}px` : "50%",
  } as CSSProperties
  const motion = reduced ? styles.fadeIn : layer.closing ? styles.zoomOut : styles.zoomIn
  return (
    <div className={cx(styles.appLayer, motion)} style={style} onAnimationEnd={onAnimationEnd}>
      <Suspense fallback={<div className={styles.loading} />}>
        <App app={layer.app} />
      </Suspense>
    </div>
  )
}
