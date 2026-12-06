import { describe, expect, it } from "vitest"
import { versionLine } from "./version"

describe("versionLine", () => {
  it("shows the release's date and short sha", () => {
    expect(versionLine({ sha: "2fd874c0a1b2c3d4e5f60718293a4b5c6d7e8f90", date: "2026-12-05" })).toBe(
      "Shirish XP [Version 2026-12-05 (2fd874c)]",
    )
  })

  it("falls back to the banner outside a release build", () => {
    expect(versionLine({})).toBe("Shirish XP [Version 1.0.2026]")
    expect(versionLine({ sha: "2fd874c" })).toBe("Shirish XP [Version 1.0.2026]")
  })
})
