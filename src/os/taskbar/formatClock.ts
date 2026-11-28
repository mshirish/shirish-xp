/** Tray clock format: h:mm AM/PM, e.g. "9:05 AM". */
export function formatClock(date: Date): string {
  const h = date.getHours()
  const m = date.getMinutes()
  return `${h % 12 || 12}:${String(m).padStart(2, "0")} ${h < 12 ? "AM" : "PM"}`
}
