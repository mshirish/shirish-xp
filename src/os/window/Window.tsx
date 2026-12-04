import { memo, Suspense, useEffect, useId, useRef, useState, type AnimationEvent } from "react"
import { Rnd } from "react-rnd"
import { appsById, windowTitle, type AppArgs, type AppId } from "../../apps/registry"
import { useWindowsStore, type WindowState } from "../../store/windows"
import { WindowControls } from "./controls"
import styles from "./Window.module.css"
import { cx } from "../cx"

const actions = () => useWindowsStore.getState()

// While a window is dragged or resized, iframes must not swallow the pointer (global.css).
const setPointerBusy = () => {
  document.body.dataset.windowDrag = ""
}
const clearPointerBusy = () => {
  delete document.body.dataset.windowDrag
}

/**
 * Luna window chrome around a lazy-loaded app. Drag by the title bar, resize from edges.
 * Memoized: the store keeps untouched windows by reference, so dragging one window
 * re-renders only that one.
 */
export const Window = memo(function Window({ win }: { win: WindowState }) {
  const app = appsById[win.appId]
  const active = useWindowsStore((s) => s.activeId === win.id)
  const titleId = useId()
  const ref = useRef<HTMLElement>(null)
  // The open animation plays once. Minimize hides the window with display: none, and showing
  // it again would restart any animation still on it.
  const [opening, setOpening] = useState(true)
  const endOpening = (e: AnimationEvent) => {
    if (e.target === e.currentTarget) setOpening(false)
  }

  // Focus moves into a window when it opens or becomes active.
  useEffect(() => {
    const el = ref.current
    if (active && !win.minimized && el && !el.contains(document.activeElement)) {
      el.focus({ preventScroll: true })
    }
  }, [active, win.minimized])

  // Clicks inside an iframe (the resume PDF) never reach the window, but they blur the
  // page and make the iframe the active element: use that to focus this window.
  useEffect(() => {
    const onBlur = () => {
      const el = document.activeElement
      if (el instanceof HTMLIFrameElement && ref.current?.contains(el)) actions().focus(win.id)
    }
    window.addEventListener("blur", onBlur)
    return () => window.removeEventListener("blur", onBlur)
  }, [win.id])

  const Icon = app.icon
  const className = cx(
    styles.window,
    opening && styles.opening,
    active ? styles.active : styles.inactive,
    win.maximized && styles.maximized,
  )

  return (
    <Rnd
      className={styles.frame}
      style={{ zIndex: win.z, display: win.minimized ? "none" : undefined }}
      position={{ x: win.x, y: win.y }}
      size={{ width: win.w, height: win.h }}
      minWidth={app.minSize.w}
      minHeight={app.minSize.h}
      dragHandleClassName={styles.titleBar}
      cancel="[data-no-drag]"
      disableDragging={win.maximized}
      enableResizing={!win.maximized}
      onMouseDown={() => actions().focus(win.id)}
      onDragStart={setPointerBusy}
      onDragStop={clearPointerBusy}
      onResizeStart={setPointerBusy}
      onResizeStop={clearPointerBusy}
      onDrag={(_, d) => actions().move(win.id, d.x, d.y)}
      onResize={(_, __, el, ___, pos) =>
        actions().resize(win.id, { x: pos.x, y: pos.y, w: el.offsetWidth, h: el.offsetHeight })
      }
    >
      <section
        ref={ref}
        className={className}
        role="dialog"
        aria-labelledby={titleId}
        tabIndex={-1}
        onAnimationEnd={endOpening}
        onFocus={() => {
          if (!active) actions().focus(win.id)
        }}
      >
        <header className={styles.titleBar} onDoubleClick={() => actions().toggleMaximize(win.id)}>
          <Icon size={16} className={styles.icon} />
          <h2 id={titleId} className={styles.title}>
            {windowTitle(win.appId, win.args)}
          </h2>
          <WindowControls
            maximized={win.maximized}
            onMinimize={() => actions().minimize(win.id)}
            onToggleMaximize={() => actions().toggleMaximize(win.id)}
            onClose={() => actions().close(win.id)}
          />
        </header>
        <div className={styles.body}>
          <Suspense fallback={null}>
            <AppBody appId={win.appId} windowId={win.id} args={win.args} />
          </Suspense>
        </div>
      </section>
    </Rnd>
  )
})

/**
 * The app inside a window. Generic over the app id so the component and its args are checked
 * as a pair (`AppsById[A]` is `AppDef<A>`), without casts.
 */
function AppBody<A extends AppId>({ appId, windowId, args }: { appId: A; windowId: string; args?: AppArgs<A> }) {
  const Body = appsById[appId].component
  return <Body windowId={windowId} args={args} />
}
