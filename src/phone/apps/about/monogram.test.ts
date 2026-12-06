import { describe, expect, it } from "vitest"
import { initialsOf, MONOGRAM_PALETTE, monogramColours } from "./monogram"

describe("initialsOf", () => {
  it("takes the first letters of the first two words", () => {
    expect(initialsOf("AMNIL Technologies")).toBe("AT")
    expect(initialsOf("Clover Tech Nepal")).toBe("CT")
    expect(initialsOf("Clark University")).toBe("CU")
  })

  it("ignores anything in brackets", () => {
    expect(initialsOf("Islington College (London Metropolitan University)")).toBe("IC")
  })

  it("uses a single word's first two letters", () => {
    expect(initialsOf("Stripe")).toBe("ST")
    expect(initialsOf("")).toBe("")
  })
})

describe("monogramColours", () => {
  it("gives each distinct place the next colour, in order, and repeats share one", () => {
    const colours = monogramColours(["AMNIL", "AMNIL", "Clover", "Clark", "Islington"])
    expect(colours.get("AMNIL")).toBe(MONOGRAM_PALETTE[0])
    expect(colours.get("Clover")).toBe(MONOGRAM_PALETTE[1])
    expect(colours.get("Clark")).toBe(MONOGRAM_PALETTE[2])
    expect(colours.get("Islington")).toBe(MONOGRAM_PALETTE[3])
  })

  it("starts the palette again past its end", () => {
    const names = Array.from({ length: MONOGRAM_PALETTE.length + 1 }, (_, i) => `Place ${i}`)
    expect(monogramColours(names).get(names.at(-1)!)).toBe(MONOGRAM_PALETTE[0])
  })

  it("keeps white text at 4.5:1 on every colour's lighter end", () => {
    const luminance = (hex: string) => {
      const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255)
      const f = (v: number) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)
      return 0.2126 * f(r!) + 0.7152 * f(g!) + 0.0722 * f(b!)
    }
    for (const { from } of MONOGRAM_PALETTE) {
      expect(1.05 / (luminance(from) + 0.05), from).toBeGreaterThanOrEqual(4.5)
    }
  })
})
