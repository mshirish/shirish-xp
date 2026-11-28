import { describe, expect, it } from "vitest"
import type { WindowState } from "../store/windows"
import { formatHash, hashForWindows, parseHash } from "./hashRoute"

describe("parseHash", () => {
  it.each([
    ["#/about", { appId: "about" }],
    ["#/projects", { appId: "projects" }],
    ["#/projects/devpilot", { appId: "projects", args: { slug: "devpilot" } }],
    ["#/projects/levant-table/", { appId: "projects", args: { slug: "levant-table" } }],
    ["#/resume", { appId: "resume" }],
    ["#/contact", { appId: "contact" }],
    ["#/cmd", { appId: "cmd" }],
  ])("reads %s", (hash, route) => {
    expect(parseHash(hash)).toEqual(route)
  })

  it.each(["", "#", "#/", "#top", "#/nope", "#/projects/Bad Slug", "#/projects/a/b", "#/projects/../x"])(
    "ignores %j",
    (hash) => {
      expect(parseHash(hash)).toBeNull()
    },
  )
})

describe("formatHash", () => {
  it("writes the app id, plus the slug when there is one", () => {
    expect(formatHash({ appId: "about" })).toBe("#/about")
    expect(formatHash({ appId: "projects", args: { slug: "devpilot" } })).toBe("#/projects/devpilot")
  })

  it("round-trips through parseHash", () => {
    for (const hash of ["#/cmd", "#/projects/cityfix-ai"]) {
      const route = parseHash(hash)
      expect(route && formatHash(route)).toBe(hash)
    }
  })
})

const win = (id: string, appId: WindowState["appId"], args?: WindowState["args"]): WindowState => ({
  id,
  appId,
  args,
  x: 0,
  y: 0,
  w: 100,
  h: 100,
  z: 1,
  minimized: false,
  maximized: false,
  restoreRect: null,
})

describe("hashForWindows", () => {
  it("follows the active window", () => {
    const windows = [win("about-1", "about"), win("projects-2", "projects", { slug: "devpilot" })]
    expect(hashForWindows({ windows, activeId: "about-1" })).toBe("#/about")
    expect(hashForWindows({ windows, activeId: "projects-2" })).toBe("#/projects/devpilot")
  })

  it("clears once the last window is closed", () => {
    expect(hashForWindows({ windows: [], activeId: null })).toBe("")
  })

  it("leaves the hash alone while every window is minimized", () => {
    expect(hashForWindows({ windows: [win("cmd-1", "cmd")], activeId: null })).toBeNull()
  })
})
