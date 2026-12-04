import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"
import { DEFAULT_WALLPAPER_ID, wallpapers } from "../data/wallpapers"
import { desktopWallpaper } from "../features/wallpapers/storage"
import { initialPhase, MUTED_KEY, readMuted, useOsStore, type OsAction, type Phase } from "./os"

function fakeStorage() {
  const data = new Map<string, string>()
  return {
    getItem: (k: string) => data.get(k) ?? null,
    setItem: (k: string, v: string) => void data.set(k, v),
    data,
  }
}

describe("mute", () => {
  afterEach(() => {
    vi.unstubAllGlobals()
    useOsStore.setState({ muted: false })
  })

  it("toggles and saves the choice", () => {
    const storage = fakeStorage()
    vi.stubGlobal("localStorage", storage)
    useOsStore.getState().toggleMute()
    expect(useOsStore.getState().muted).toBe(true)
    expect(storage.data.get(MUTED_KEY)).toBe("1")
    expect(readMuted()).toBe(true)
    useOsStore.getState().toggleMute()
    expect(storage.data.get(MUTED_KEY)).toBe("0")
    expect(readMuted()).toBe(false)
  })

  it("survives storage that throws", () => {
    vi.stubGlobal("localStorage", {
      getItem: () => {
        throw new Error("blocked")
      },
      setItem: () => {
        throw new Error("blocked")
      },
    })
    expect(readMuted()).toBe(false)
    expect(() => useOsStore.getState().toggleMute()).not.toThrow()
    expect(useOsStore.getState().muted).toBe(true)
  })

  it("defaults to unmuted when storage is missing", () => {
    vi.stubGlobal("localStorage", undefined)
    expect(readMuted()).toBe(false)
  })
})

describe("welcome balloon", () => {
  it("is marked shown once and stays shown", () => {
    useOsStore.setState({ balloonShown: false })
    useOsStore.getState().markBalloonShown()
    expect(useOsStore.getState().balloonShown).toBe(true)
  })
})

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

  it.each<[Phase, OsAction]>([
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
    useOsStore.getState()[action]()
    expect(phase()).toBe(from)
  })

  it("finishBoot is idempotent (click and timer can both fire)", () => {
    const { finishBoot } = useOsStore.getState()
    finishBoot()
    finishBoot()
    expect(phase()).toBe("login")
  })
})

describe("wallpaper", () => {
  const third = wallpapers[2]!.id

  afterEach(() => {
    vi.unstubAllGlobals()
    useOsStore.setState({ wallpaperId: DEFAULT_WALLPAPER_ID })
  })

  it("defaults to the first wallpaper", () => {
    expect(DEFAULT_WALLPAPER_ID).toBe(wallpapers[0]!.id)
    vi.stubGlobal("localStorage", fakeStorage())
    expect(desktopWallpaper.read()).toBe(DEFAULT_WALLPAPER_ID)
  })

  it("setWallpaper changes the background and saves it", () => {
    const storage = fakeStorage()
    vi.stubGlobal("localStorage", storage)
    useOsStore.getState().setWallpaper(third)
    expect(useOsStore.getState().wallpaperId).toBe(third)
    expect(storage.data.get(desktopWallpaper.key)).toBe(third)
    expect(desktopWallpaper.read()).toBe(third)
  })

  it("ignores portrait photos, set or saved", () => {
    const portrait = wallpapers.find((w) => w.orientation === "portrait")!
    const storage = fakeStorage()
    vi.stubGlobal("localStorage", storage)
    useOsStore.getState().setWallpaper(portrait.id)
    expect(useOsStore.getState().wallpaperId).toBe(DEFAULT_WALLPAPER_ID)
    expect(storage.data.has(desktopWallpaper.key)).toBe(false)
    expect(desktopWallpaper.resolve(portrait.id)).toBe(DEFAULT_WALLPAPER_ID)
  })

  it("ignores unknown ids", () => {
    const storage = fakeStorage()
    vi.stubGlobal("localStorage", storage)
    useOsStore.getState().setWallpaper("nope")
    expect(useOsStore.getState().wallpaperId).toBe(DEFAULT_WALLPAPER_ID)
    expect(storage.data.has(desktopWallpaper.key)).toBe(false)
  })

  it("falls back to the default for an unknown or missing saved id", () => {
    expect(desktopWallpaper.resolve("deleted-picture")).toBe(DEFAULT_WALLPAPER_ID)
    expect(desktopWallpaper.resolve(null)).toBe(DEFAULT_WALLPAPER_ID)
    expect(desktopWallpaper.resolve(undefined)).toBe(DEFAULT_WALLPAPER_ID)
    const storage = fakeStorage()
    storage.setItem(desktopWallpaper.key, "deleted-picture")
    vi.stubGlobal("localStorage", storage)
    expect(desktopWallpaper.read()).toBe(DEFAULT_WALLPAPER_ID)
  })

  it("survives storage that throws or is missing", () => {
    vi.stubGlobal("localStorage", {
      getItem: () => {
        throw new Error("blocked")
      },
      setItem: () => {
        throw new Error("blocked")
      },
    })
    expect(desktopWallpaper.read()).toBe(DEFAULT_WALLPAPER_ID)
    expect(() => useOsStore.getState().setWallpaper(third)).not.toThrow()
    expect(useOsStore.getState().wallpaperId).toBe(third)
    vi.stubGlobal("localStorage", undefined)
    expect(desktopWallpaper.read()).toBe(DEFAULT_WALLPAPER_ID)
  })
})
