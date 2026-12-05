import { describe, expect, it } from "vitest"
import { EDGE, GAP, placePopover } from "./placement"

const area = { width: 390, height: 800 }
const size = { width: 200, height: 80 }

describe("placePopover", () => {
  it("sits centred below an anchor with room under it", () => {
    const p = placePopover({ x: 150, y: 100, width: 90, height: 24 }, size, area)
    expect(p.side).toBe("below")
    expect(p.y).toBe(124 + GAP)
    expect(p.x).toBe(195 - 100)
    expect(p.arrowX).toBe(100)
  })

  it("flips above an anchor near the bottom", () => {
    const p = placePopover({ x: 150, y: 760, width: 90, height: 24 }, size, area)
    expect(p.side).toBe("above")
    expect(p.y).toBe(760 - GAP - 80)
  })

  it("stays inside the edges and keeps the arrow on the anchor", () => {
    const left = placePopover({ x: 4, y: 100, width: 40, height: 20 }, size, area)
    expect(left.x).toBe(EDGE)
    expect(left.arrowX).toBe(24 - EDGE)

    const right = placePopover({ x: 360, y: 100, width: 26, height: 20 }, size, area)
    expect(right.x).toBe(area.width - EDGE - size.width)
    expect(right.arrowX).toBeLessThanOrEqual(size.width - 16)
  })

  it("keeps the arrow off the rounded corners", () => {
    const p = placePopover({ x: 0, y: 100, width: 4, height: 20 }, size, area)
    expect(p.arrowX).toBe(16)
  })

  it("picks the roomier side when neither fits", () => {
    const tall = { width: 200, height: 500 }
    expect(placePopover({ x: 100, y: 300, width: 50, height: 20 }, tall, area).side).toBe("below")
    expect(placePopover({ x: 100, y: 500, width: 50, height: 20 }, tall, area).side).toBe("above")
  })
})
