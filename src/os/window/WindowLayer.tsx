import { useLayoutEffect, useRef } from "react"
import { useWindowsStore } from "../../store/windows"
import { Window } from "./Window"
import styles from "./WindowLayer.module.css"

/** The desktop area above the taskbar. Keeps the store's desktop size in sync. */
export function WindowLayer() {
  const windows = useWindowsStore((s) => s.windows)
  const setDesktopSize = useWindowsStore((s) => s.setDesktopSize)
  const ref = useRef<HTMLDivElement>(null)

  useLayoutEffect(() => {
    const el = ref.current
    if (!el) return
    const sync = () => setDesktopSize({ w: el.clientWidth, h: el.clientHeight })
    sync()
    const observer = new ResizeObserver(sync)
    observer.observe(el)
    return () => observer.disconnect()
  }, [setDesktopSize])

  return (
    <div ref={ref} className={styles.layer}>
      {windows.map((win) => (
        <Window key={win.id} win={win} />
      ))}
    </div>
  )
}
