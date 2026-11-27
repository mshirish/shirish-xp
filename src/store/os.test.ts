import { beforeEach, describe, expect, it } from "vitest"
import { initialPhase, useOsStore, type Phase } from "./os"

const setPhase = (phase: Phase) => useOsStore.setState({ phase })
const phase = () => useOsStore.getState().phase

describe("initialPhase", () => {
  it("boots on a normal visit", () => {
    expect(initialPhase({ reducedMotion: false, hash: "" })).toBe("boot")
  })

  it("skips boot for reduced motion", () => {
    expect(initialPhase({ reducedMotion: true, hash: "" })).toBe("login")
  })

  it("skips boot for a deep link but still shows login", () => {
    expect(initialPhase({ reducedMotion: false, hash: "#/projects/devpilot" })).toBe("login")
  })

  it("ignores a plain anchor hash", () => {
    expect(initialPhase({ reducedMotion: false, hash: "#top" })).toBe("boot")
  })
})

describe("os phase machine", () => {
  beforeEach(() => setPhase("boot"))

  it("walks the full cycle: boot → login → desktop → shutdown → boot", () => {
    const os = useOsStore.getState()
    os.finishBoot()
    expect(phase()).toBe("login")
    os.logIn()
    expect(phase()).toBe("desktop")
    os.shutDown()
    expect(phase()).toBe("shutdown")
    os.restart()
    expect(phase()).toBe("boot")
  })

  it("logs off from the desktop back to login", () => {
    setPhase("desktop")
    useOsStore.getState().logOff()
    expect(phase()).toBe("login")
  })

  it.each<[Phase, keyof ReturnType<typeof useOsStore.getState>]>([
    ["boot", "logIn"],
    ["boot", "shutDown"],
    ["login", "finishBoot"],
    ["login", "shutDown"],
    ["login", "logOff"],
    ["desktop", "logIn"],
    ["desktop", "restart"],
    ["shutdown", "logIn"],
    ["shutdown", "logOff"],
  ])("ignores an invalid transition from %s via %s", (from, action) => {
    setPhase(from)
    const fn = useOsStore.getState()[action]
    if (typeof fn === "function") fn()
    expect(phase()).toBe(from)
  })

  it("finishBoot is idempotent (click and timer can both fire)", () => {
    const { finishBoot } = useOsStore.getState()
    finishBoot()
    finishBoot()
    expect(phase()).toBe("login")
  })
})
