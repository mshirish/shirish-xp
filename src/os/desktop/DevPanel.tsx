import { apps } from "../../apps/registry"
import { useOsStore } from "../../store/os"
import { useWindowsStore } from "../../store/windows"
import styles from "./DevPanel.module.css"

/**
 * TEMPORARY until Prompt 3 (desktop icons + Start menu).
 * Log Off / Shut Down always show so the e2e smoke can click through phases;
 * the app launchers only show in `npm run dev`.
 */
export function DevPanel() {
  const open = useWindowsStore((s) => s.open)
  const logOff = useOsStore((s) => s.logOff)
  const shutDown = useOsStore((s) => s.shutDown)

  return (
    <div className={styles.panel} role="group" aria-label="Developer panel (temporary)">
      {import.meta.env.DEV && (
        <div className={styles.row}>
          {apps.map((app) => (
            <button key={app.id} type="button" onClick={() => open(app.id)}>
              {app.title}
            </button>
          ))}
        </div>
      )}
      <div className={styles.row}>
        <button type="button" onClick={logOff}>
          Log Off
        </button>
        <button type="button" onClick={shutDown}>
          Shut Down
        </button>
      </div>
    </div>
  )
}
