import { describe, expect, it } from "vitest"
import {
  canGoBack,
  canGoForward,
  createHistory,
  currentEntry,
  currentPage,
  goBack,
  goForward,
  visit,
} from "./history"

describe("project window history", () => {
  it("starts on the given page with nowhere to go", () => {
    const h = createHistory("devpilot")
    expect(currentPage(h)).toBe("devpilot")
    expect(canGoBack(h)).toBe(false)
    expect(canGoForward(h)).toBe(false)
  })

  it("visit pushes a page and enables Back", () => {
    const h = visit(createHistory(null), "devpilot")
    expect(currentPage(h)).toBe("devpilot")
    expect(canGoBack(h)).toBe(true)
    expect(currentPage(goBack(h))).toBeNull()
  })

  it("visiting the current page is a no-op and keeps identity", () => {
    const h = createHistory(null)
    expect(visit(h, null)).toBe(h)
  })

  it("Back then Forward returns to the same visit", () => {
    const h = visit(visit(createHistory(null), "a"), "b")
    const back = goBack(h)
    expect(currentPage(back)).toBe("a")
    expect(canGoForward(back)).toBe(true)
    const fwd = goForward(back)
    expect(currentEntry(fwd)).toEqual(currentEntry(h))
  })

  it("visiting after Back drops forward entries and uses a fresh id", () => {
    const h = visit(visit(createHistory(null), "a"), "b")
    const branched = visit(goBack(goBack(h)), "c")
    expect(branched.entries.map((e) => e.page)).toEqual([null, "c"])
    expect(canGoForward(branched)).toBe(false)
    const ids = [...h.entries, ...branched.entries].map((e) => e.id)
    expect(new Set(ids).size).toBe(4) // null(0), a(1), b(2), c(3)
  })

  it("Back and Forward at the ends change nothing", () => {
    const h = createHistory(null)
    expect(goBack(h)).toBe(h)
    expect(goForward(h)).toBe(h)
  })
})
