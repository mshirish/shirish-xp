import { describe, expect, it } from "vitest"
import { resumeVersions } from "../../data/resume"
import { findVersion, isPdfResponse, resumeUrl } from "./resumeFile"

describe("findVersion", () => {
  it("defaults to the first version", () => {
    expect(findVersion(undefined)).toBe(resumeVersions[0])
    expect(findVersion("nope")).toBe(resumeVersions[0])
  })

  it("finds a version by id", () => {
    expect(findVersion("cloud-support").file).toBe("shirish-maharjan-resume.pdf")
  })
})

describe("resumeUrl", () => {
  const v = findVersion("cloud-support")

  it("points at the PDF under /resume/", () => {
    expect(resumeUrl(v)).toBe("/resume/shirish-maharjan-resume.pdf")
  })

  it("encodes spaces in a file name", () => {
    expect(resumeUrl({ ...v, file: "A B - C.pdf" })).toBe("/resume/A%20B%20-%20C.pdf")
  })

  it("respects a base path with or without a trailing slash", () => {
    expect(resumeUrl(v, "/xp/")).toMatch(/^\/xp\/resume\//)
    expect(resumeUrl(v, "/xp")).toMatch(/^\/xp\/resume\//)
  })
})

describe("isPdfResponse", () => {
  const res = (ok: boolean, type: string | null) => ({ ok, headers: new Headers(type ? { "content-type": type } : {}) })

  it("accepts an OK PDF", () => {
    expect(isPdfResponse(res(true, "application/pdf"))).toBe(true)
  })

  it("rejects the SPA fallback page and error responses", () => {
    expect(isPdfResponse(res(true, "text/html"))).toBe(false)
    expect(isPdfResponse(res(false, "application/pdf"))).toBe(false)
    expect(isPdfResponse(res(true, null))).toBe(false)
  })
})
