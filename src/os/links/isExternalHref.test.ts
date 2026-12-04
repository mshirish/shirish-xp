import { describe, expect, it } from "vitest"
import { isExternalHref } from "./isExternalHref"

describe("isExternalHref", () => {
  it("is true for http and https URLs", () => {
    expect(isExternalHref("https://github.com/x")).toBe(true)
    expect(isExternalHref("http://example.com")).toBe(true)
    expect(isExternalHref("HTTPS://EXAMPLE.COM")).toBe(true)
  })

  it("is false for mailto, in-app hashes and site paths", () => {
    expect(isExternalHref("mailto:someone@example.com")).toBe(false)
    expect(isExternalHref("#/projects")).toBe(false)
    expect(isExternalHref("/resume/cv.pdf")).toBe(false)
  })
})
