import { SpeakerIcon } from "../../assets/icons/SpeakerIcon"
import { useOsStore } from "../../store/os"
import { Clock } from "./Clock"
import styles from "./Taskbar.module.css"

/** Notification area: speaker (mute toggle) and clock. */
export function Tray() {
  const muted = useOsStore((s) => s.muted)
  const toggleMute = useOsStore((s) => s.toggleMute)

  return (
    <div className={styles.tray}>
      <button
        type="button"
        className={styles.trayButton}
        aria-label={muted ? "Unmute sounds" : "Mute sounds"}
        aria-pressed={muted}
        title={muted ? "Sounds off" : "Sounds on"}
        onClick={toggleMute}
      >
        <SpeakerIcon size={16} muted={muted} />
      </button>
      <Clock />
    </div>
  )
}
