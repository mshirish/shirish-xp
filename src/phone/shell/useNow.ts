import { useEffect, useState } from "react"
import { msUntilNextMinute } from "./clock"

/**
 * The current time, re-rendering on each new minute. Phones pause timers while asleep,
 * so it also refreshes when the page becomes visible again.
 */
export function useNow(): Date {
  const [now, setNow] = useState(() => new Date())

  useEffect(() => {
    let timer: ReturnType<typeof setTimeout>
    const tick = () => {
      const date = new Date()
      setNow(date)
      timer = setTimeout(tick, msUntilNextMinute(date))
    }
    timer = setTimeout(tick, msUntilNextMinute(new Date()))
    const onVisible = () => {
      if (document.visibilityState !== "visible") return
      clearTimeout(timer)
      tick()
    }
    document.addEventListener("visibilitychange", onVisible)
    return () => {
      clearTimeout(timer)
      document.removeEventListener("visibilitychange", onVisible)
    }
  }, [])

  return now
}
