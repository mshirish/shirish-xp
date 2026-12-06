import { describe, expect, it } from "vitest"
import { buildInfo } from "./env.mjs"

const SHA = "2fd874c0a1b2c3d4e5f60718293a4b5c6d7e8f90"
const release = { VITE_BUILD_SHA: SHA, VITE_BUILD_DATE: "2026-12-06", VITE_CONTACT_API_URL: "/api/contact" }

describe("buildInfo", () => {
  it("is a plain build at / without a sha", () => {
    expect(buildInfo({})).toEqual({ base: "/" })
    expect(buildInfo({ VITE_BUILD_SHA: "" })).toEqual({ base: "/" })
  })

  it("puts a release under its own path", () => {
    expect(buildInfo(release)).toEqual({ base: `/releases/${SHA}/`, sha: SHA, date: "2026-12-06" })
  })

  it("fails a release without the contact API", () => {
    expect(() => buildInfo({ ...release, VITE_CONTACT_API_URL: "" })).toThrow(/VITE_CONTACT_API_URL is empty/)
  })

  it("fails a release with a short sha or a bad date", () => {
    expect(() => buildInfo({ ...release, VITE_BUILD_SHA: "2fd874c" })).toThrow(/full git sha/)
    expect(() => buildInfo({ ...release, VITE_BUILD_DATE: "06/12/2026" })).toThrow(/YYYY-MM-DD/)
  })
})
