import { useEffect, useState } from "react"
import { formatClock } from "./formatClock"
import styles from "./Taskbar.module.css"

const msToNextMinute = () => 60_000 - (Date.now() % 60_000) + 50

export function Clock() {
  const [now, setNow] = useState(() => new Date())

  useEffect(() => {
    let timer = 0
    const tick = () => {
      setNow(new Date())
      timer = window.setTimeout(tick, msToNextMinute())
    }
    timer = window.setTimeout(tick, msToNextMinute())
    return () => window.clearTimeout(timer)
  }, [])

  return (
    <time
      className={styles.clock}
      dateTime={now.toISOString()}
      title={now.toLocaleDateString(undefined, { dateStyle: "full" })}
    >
      {formatClock(now)}
    </time>
  )
}
