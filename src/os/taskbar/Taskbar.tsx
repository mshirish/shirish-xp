import { useWindowsStore } from "../../store/windows"
import { StartButton } from "./StartButton"
import { TaskbarButton } from "./TaskbarButton"
import { Tray } from "./Tray"
import styles from "./Taskbar.module.css"

export function Taskbar() {
  const windows = useWindowsStore((s) => s.windows)

  return (
    <footer className={styles.taskbar}>
      <StartButton />
      <div className={styles.tasks} role="group" aria-label="Open windows">
        {windows.map((win) => (
          <TaskbarButton key={win.id} win={win} />
        ))}
      </div>
      <Tray />
    </footer>
  )
}
