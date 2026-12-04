import { describe, expect, it } from "vitest"
import { format, plural } from "./format"

describe("format", () => {
  it("fills every placeholder and leaves unknown ones as written", () => {
    expect(format("Hi {name}, {other}. Bye {name}.", { name: "A" })).toBe("Hi A, {other}. Bye A.")
  })

  it("takes numbers", () => {
    expect(format("{title}: {width} × {height}", { title: "Autumn", width: 1920, height: 1080 })).toBe(
      "Autumn: 1920 × 1080",
    )
  })
})

describe("plural", () => {
  const forms = { one: "1 term", other: "{count} terms" }

  it("picks the form by count and fills {count}", () => {
    expect(plural(1, forms)).toBe("1 term")
    expect(plural(0, forms)).toBe("0 terms")
    expect(plural(12, forms)).toBe("12 terms")
  })
})
