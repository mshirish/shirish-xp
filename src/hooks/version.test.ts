import { describe, expect, it } from "vitest"
import { pickVersion, versionOverride, type VersionEnv } from "./version"

const env = (over: Partial<VersionEnv>): VersionEnv => ({
  search: "",
  coarsePointer: false,
  screen: { width: 1920, height: 1080 },
  viewportWidth: 1440,
  ...over,
})

const phone = { coarsePointer: true, screen: { width: 393, height: 852 }, viewportWidth: 393 }

describe("pickVersion", () => {
  it("gives a desktop browser the desktop", () => {
    expect(pickVersion(env({}))).toBe("desktop")
    expect(pickVersion(env({ viewportWidth: 900 }))).toBe("desktop")
  })

  it("gives a narrow desktop window PlainSite", () => {
    expect(pickVersion(env({ viewportWidth: 899 }))).toBe("plain")
  })

  it("gives phones and tablets the phone, held either way", () => {
    expect(pickVersion(env(phone))).toBe("phone")
    expect(pickVersion(env({ ...phone, screen: { width: 852, height: 393 }, viewportWidth: 852 }))).toBe("phone")
    expect(pickVersion(env({ coarsePointer: true, screen: { width: 768, height: 1024 }, viewportWidth: 1024 }))).toBe(
      "phone",
    )
  })

  it("gives a big touch screen the desktop", () => {
    expect(pickVersion(env({ coarsePointer: true, screen: { width: 1366, height: 1024 } }))).toBe("desktop")
  })

  it("lets ?view= force any version", () => {
    expect(pickVersion(env({ search: "?view=phone" }))).toBe("phone")
    expect(pickVersion(env({ ...phone, search: "?view=desktop" }))).toBe("desktop")
    expect(pickVersion(env({ search: "?a=1&view=plain" }))).toBe("plain")
  })
})

describe("versionOverride", () => {
  it("ignores anything but the three names", () => {
    expect(versionOverride("")).toBeNull()
    expect(versionOverride("?view=tablet")).toBeNull()
    expect(versionOverride("?view=PHONE")).toBeNull()
    expect(versionOverride("?view=")).toBeNull()
  })
})
