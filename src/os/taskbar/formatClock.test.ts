import { describe, expect, it } from "vitest"
import { formatClock } from "./formatClock"

const at = (h: number, m: number) => new Date(2026, 10, 27, h, m)

describe("formatClock", () => {
  it.each([
    [0, 0, "12:00 AM"],
    [9, 5, "9:05 AM"],
    [11, 59, "11:59 AM"],
    [12, 0, "12:00 PM"],
    [13, 7, "1:07 PM"],
    [23, 30, "11:30 PM"],
  ])("%i:%i → %s", (h, m, expected) => {
    expect(formatClock(at(h, m))).toBe(expected)
  })
})
