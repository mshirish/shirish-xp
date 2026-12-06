import { describe, expect, it } from "vitest"
import { releasesToPrune } from "./prune.mjs"

const index = (id: string, day: number): [string, string] => [
  `releases/${id}/index.html`,
  `2026-12-${String(day).padStart(2, "0")}T10:00:00.000Z`,
]

describe("releasesToPrune", () => {
  const twelve = Array.from({ length: 12 }, (_, i) => index(`r${i + 1}`, i + 1)) // r12 is newest

  it("keeps the newest N and deletes the rest, oldest first", () => {
    expect(releasesToPrune(twelve, [], 10)).toEqual(["r1", "r2"])
  })

  it("never deletes a release a pointer names, however old", () => {
    expect(releasesToPrune(twelve, ["r1"], 10)).toEqual(["r2"])
    expect(releasesToPrune(twelve, ["r1", "r2"], 10)).toEqual([])
  })

  it("never deletes the placeholder, and ignores keys that aren't a release's index.html", () => {
    const keys = [index("placeholder", 1), ["releases/r9/assets/x.js", "2026-12-01T00:00:00Z"] as [string, string]]
    expect(releasesToPrune([...keys, index("r9", 2), index("r10", 3)], [], 1)).toEqual(["r9"])
  })

  it("does nothing when there are fewer than N", () => {
    expect(releasesToPrune(twelve.slice(0, 3), [], 10)).toEqual([])
  })
})
