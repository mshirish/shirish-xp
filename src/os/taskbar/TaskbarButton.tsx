import { memo } from "react"
import { appsById, windowTitle } from "../../apps/registry"
import { useWindowsStore, type WindowState } from "../../store/windows"
import styles from "./Taskbar.module.css"

/** One button per open window. Pressed look when its window is active. Memoized like Window. */
export const TaskbarButton = memo(function TaskbarButton({ win }: { win: WindowState }) {
  const active = useWindowsStore((s) => s.activeId === win.id && !win.minimized)
  const taskbarClick = useWindowsStore((s) => s.taskbarClick)
  const app = appsById[win.appId]
  const Icon = app.icon
  const title = windowTitle(win.appId, win.args)

  return (
    <button
      type="button"
      className={styles.task}
      aria-pressed={active}
      title={title}
      onClick={() => taskbarClick(win.id)}
    >
      <Icon size={16} className={styles.taskIcon} />
      <span className={styles.taskLabel}>{title}</span>
    </button>
  )
})
