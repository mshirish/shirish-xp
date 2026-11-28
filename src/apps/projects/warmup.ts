// URLs already requested this session. Module-level, so it survives the window closing
// and reopening, and resets only on a full page load.
const fired = new Set<string>()

type NetworkInformation = { saveData?: boolean }

/**
 * Wakes a sleeping free-tier backend so the live demo is warm by the time someone clicks
 * through. Fire-and-forget: one request per URL per session, no retries. The response is
 * opaque (`no-cors`) and ignored. Skipped when the visitor has asked to save data.
 */
export function warmUp(url: string | undefined) {
  if (!url || fired.has(url)) return
  const connection = (navigator as Navigator & { connection?: NetworkInformation }).connection
  if (connection?.saveData) return
  fired.add(url)
  fetch(url, { mode: "no-cors", cache: "no-store" }).catch(() => {})
}
