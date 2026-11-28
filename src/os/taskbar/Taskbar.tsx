import { useCallback, useRef, useState } from "react"
import { useWindowsStore } from "../../store/windows"
import { StartMenu } from "../startmenu/StartMenu"
import { Balloon } from "./Balloon"
import { StartButton } from "./StartButton"
import { TaskbarButton } from "./TaskbarButton"
import { Tray } from "./Tray"
import styles from "./Taskbar.module.css"

export function Taskbar() {
  const windows = useWindowsStore((s) => s.windows)
  const [startOpen, setStartOpen] = useState(false)
  const startRef = useRef<HTMLButtonElement>(null)

  const closeStart = useCallback((focusStart: boolean) => {
    setStartOpen(false)
    if (focusStart) startRef.current?.focus()
  }, [])

  return (
    <>
      {startOpen && <StartMenu onClose={closeStart} startButtonRef={startRef} />}
      <footer className={styles.taskbar}>
        <StartButton ref={startRef} open={startOpen} onClick={() => setStartOpen((v) => !v)} />
        <div className={styles.tasks} role="group" aria-label="Open windows">
          {windows.map((win) => (
            <TaskbarButton key={win.id} win={win} />
          ))}
        </div>
        <Tray />
        <Balloon />
      </footer>
    </>
  )
}
