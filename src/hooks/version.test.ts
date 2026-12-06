import { describe, expect, it } from "vitest"
import { pickVersion, switchVersion, versionOverride, type VersionEnv } from "./version"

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

describe("switchVersion", () => {
  it("switches between the phone and the desktop or PlainSite", () => {
    expect(switchVersion("desktop", "phone")).toBe("phone")
    expect(switchVersion("plain", "phone")).toBe("phone")
    expect(switchVersion("phone", "desktop")).toBe("desktop")
    expect(switchVersion("phone", "plain")).toBe("plain")
  })

  it("doesn't switch between the desktop and PlainSite (Root follows the width itself)", () => {
    expect(switchVersion("desktop", "plain")).toBe("desktop")
    expect(switchVersion("plain", "desktop")).toBe("plain")
  })

  it("keeps the version when nothing changed", () => {
    expect(switchVersion("phone", "phone")).toBe("phone")
    expect(switchVersion("desktop", "desktop")).toBe("desktop")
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
