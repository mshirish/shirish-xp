/** Clock text for the phone, in the visitor's own locale (tests pass one). */

/** "3:06 PM" (or "15:06"): the status bar. */
export function formatTime(date: Date, locale?: string): string {
  return new Intl.DateTimeFormat(locale, { hour: "numeric", minute: "2-digit" }).format(date)
}

/** "3:06": the lock screen's big clock, without AM/PM. */
export function formatLockTime(date: Date, locale?: string): string {
  return new Intl.DateTimeFormat(locale, { hour: "numeric", minute: "2-digit" })
    .formatToParts(date)
    .filter((part) => part.type !== "dayPeriod")
    .map((part) => part.value)
    .join("")
    .trim()
}

/** "Thursday, December 3": under the lock screen clock. */
export function formatLockDate(date: Date, locale?: string): string {
  return new Intl.DateTimeFormat(locale, { weekday: "long", month: "long", day: "numeric" }).format(date)
}

/** Milliseconds until the next minute starts, so the clock ticks on the minute. */
export function msUntilNextMinute(date: Date): number {
  return 60_000 - (date.getSeconds() * 1000 + date.getMilliseconds())
}
