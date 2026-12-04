import { describe, expect, it } from "vitest"
import { formatLockDate, formatLockTime, formatTime, msUntilNextMinute } from "./clock"
import { hintOpacity, knobOffset, maxTravel, reachedEnd, UNLOCK_SLACK } from "./slider"

describe("clock", () => {
  const afternoon = new Date(2026, 11, 3, 15, 6, 42, 500)

  it("formats the status bar time with AM/PM in en-US", () => {
    expect(formatTime(afternoon, "en-US")).toMatch(/^3:06\sPM$/)
  })

  it("drops AM/PM on the lock screen", () => {
    expect(formatLockTime(afternoon, "en-US")).toBe("3:06")
    expect(formatLockTime(new Date(2026, 0, 1, 9, 5), "en-US")).toBe("9:05")
  })

  it("follows 24-hour locales", () => {
    expect(formatLockTime(afternoon, "en-GB")).toBe("15:06")
  })

  it("writes the date out", () => {
    expect(formatLockDate(afternoon, "en-US")).toBe("Thursday, December 3")
  })

  it("waits until the next minute", () => {
    expect(msUntilNextMinute(afternoon)).toBe(17_500)
    expect(msUntilNextMinute(new Date(2026, 0, 1, 0, 0, 0, 0))).toBe(60_000)
  })
})

describe("slide to unlock", () => {
  it("travels inside the track's padding", () => {
    expect(maxTravel(300, 70)).toBe(222)
    expect(maxTravel(50, 70)).toBe(0)
  })

  it("clamps the knob between the start and the end", () => {
    expect(knobOffset(100, 80, 222)).toBe(0)
    expect(knobOffset(100, 200, 222)).toBe(100)
    expect(knobOffset(100, 900, 222)).toBe(222)
  })

  it("unlocks only at the end", () => {
    expect(reachedEnd(222, 222)).toBe(true)
    expect(reachedEnd(222 - UNLOCK_SLACK, 222)).toBe(true)
    expect(reachedEnd(222 - UNLOCK_SLACK - 1, 222)).toBe(false)
    expect(reachedEnd(110, 222)).toBe(false)
    expect(reachedEnd(0, 0)).toBe(false)
  })

  it("fades the hint as the knob moves", () => {
    expect(hintOpacity(0, 200)).toBe(1)
    expect(hintOpacity(60, 200)).toBeCloseTo(0.5)
    expect(hintOpacity(200, 200)).toBe(0)
  })
})
