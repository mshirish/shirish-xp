import { describe, expect, it } from "vitest"
import { wallpapers } from "../../data/wallpapers"
import { imageViewerSize } from "./openSize"

// Chrome added round the photo: 12px grey margin each side, 3px frame each side;
// vertically also the 40px toolbar, the 30px title bar and the 3px bottom frame.
const CHROME_W = 2 * 12 + 2 * 3
const CHROME_H = 2 * 12 + 40 + 30 + 3
const DESK = { w: 1440, h: 870 }

describe("imageViewerSize", () => {
  const landscape = wallpapers.find((w) => w.orientation === "landscape" && w.width >= DESK.w)!
  const portrait = wallpapers.find((w) => w.orientation === "portrait")!

  it.each([
    ["landscape", landscape],
    ["portrait", portrait],
  ])("fits a %s photo within 85% of the desktop, keeping its aspect ratio", (_, picture) => {
    const { w, h } = imageViewerSize({ wallpaperId: picture.id }, DESK)
    const photo = { w: w - CHROME_W, h: h - CHROME_H }
    expect(photo.w).toBeLessThanOrEqual(Math.round(DESK.w * 0.85))
    expect(photo.h).toBeLessThanOrEqual(Math.round(DESK.h * 0.85))
    // One side touches the 85% box; the ratio matches the photo's to within rounding.
    expect(Math.max(photo.w / (DESK.w * 0.85), photo.h / (DESK.h * 0.85))).toBeCloseTo(1, 2)
    expect(photo.w / photo.h).toBeCloseTo(picture.width / picture.height, 1)
  })

  it("never enlarges a photo past its own size", () => {
    const { w, h } = imageViewerSize({ wallpaperId: landscape.id }, { w: 10_000, h: 10_000 })
    expect({ w: w - CHROME_W, h: h - CHROME_H }).toEqual({ w: landscape.width, h: landscape.height })
  })
})
