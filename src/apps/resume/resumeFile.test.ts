import { describe, expect, it } from "vitest"
import { resumeVersions } from "../../data/resume"
import { findVersion, isPdfResponse, resumeUrl } from "./resumeFile"

describe("findVersion", () => {
  it("defaults to Software Engineer", () => {
    expect(findVersion(undefined).label).toBe("Software Engineer")
    expect(findVersion("nope").id).toBe(resumeVersions[0]?.id)
  })

  it("finds a version by id", () => {
    expect(findVersion("full-stack").label).toBe("Full Stack")
  })
})

describe("resumeUrl", () => {
  const v = findVersion("full-stack")

  it("encodes spaces in the file name", () => {
    expect(resumeUrl(v)).toBe("/resume/Shirish%20Maharjan%20Resume%20-%20Full%20Stack.pdf")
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
