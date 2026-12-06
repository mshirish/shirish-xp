/// <reference types="node" />
import { statSync } from "node:fs"
import { fileURLToPath } from "node:url"
import sharp from "sharp"
import { describe, expect, it } from "vitest"
import { AVATAR_FILES, avatarImage, avatarSrcSet } from "./avatar"

const SIZES = [64, 128, 256, 512]
const file = (size: number) => fileURLToPath(new URL(`../assets/avatar/avatar-${size}.webp`, import.meta.url))

describe("avatar files", () => {
  for (const size of SIZES) {
    it(`avatar-${size}.webp is square, ≤ 40 KB and has no metadata`, async () => {
      expect(statSync(file(size)).size).toBeLessThanOrEqual(40 * 1024)
      const meta = await sharp(file(size)).metadata()
      expect([meta.width, meta.height]).toEqual([size, size])
      expect({ exif: meta.exif, icc: meta.icc, xmp: meta.xmp, iptc: meta.iptc }).toEqual({
        exif: undefined,
        icc: undefined,
        xmp: undefined,
        iptc: undefined,
      })
    })
  }
})

describe("avatarImage", () => {
  it("lists every size in the srcset", () => {
    expect(AVATAR_FILES.map((f) => f.width)).toEqual(SIZES)
    expect(avatarSrcSet.split(", ")).toHaveLength(SIZES.length)
  })

  it("sizes the image and picks a src sharp at 2×", () => {
    const img = avatarImage(48)
    expect(img).toMatchObject({ width: 48, height: 48, sizes: "48px", srcSet: avatarSrcSet })
    expect(img.src).toBe(AVATAR_FILES[1]!.src) // 128 ≥ 96
    expect(avatarImage(64).src).toBe(AVATAR_FILES[1]!.src)
    expect(avatarImage(128).src).toBe(AVATAR_FILES[2]!.src)
    expect(avatarImage(400).src).toBe(AVATAR_FILES[3]!.src) // the largest when nothing is 2×
  })
})
