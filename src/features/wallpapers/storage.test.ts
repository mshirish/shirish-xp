import { afterEach, describe, expect, it, vi } from "vitest"
import { DEFAULT_WALLPAPER_ID, wallpapers } from "../../data/wallpapers"
import { desktopWallpaper, phoneWallpaper } from "./storage"

function fakeStorage() {
  const data = new Map<string, string>()
  return {
    getItem: (k: string) => data.get(k) ?? null,
    setItem: (k: string, v: string) => void data.set(k, v),
    data,
  }
}

const portrait = wallpapers.find((w) => w.orientation === "portrait")!

describe("phone wallpaper", () => {
  afterEach(() => vi.unstubAllGlobals())

  it("defaults to the first photo", () => {
    vi.stubGlobal("localStorage", fakeStorage())
    expect(phoneWallpaper.read()).toBe(wallpapers[0]!.id)
  })

  it("accepts portrait photos, unlike the desktop", () => {
    vi.stubGlobal("localStorage", fakeStorage())
    expect(phoneWallpaper.save(portrait.id)).toBe(true)
    expect(phoneWallpaper.read()).toBe(portrait.id)
    expect(desktopWallpaper.save(portrait.id)).toBe(false)
  })

  it("is stored apart from the desktop's choice", () => {
    vi.stubGlobal("localStorage", fakeStorage())
    phoneWallpaper.save(portrait.id)
    expect(phoneWallpaper.key).not.toBe(desktopWallpaper.key)
    expect(desktopWallpaper.read()).toBe(DEFAULT_WALLPAPER_ID)
  })

  it("rejects unknown ids and falls back for a bad saved one", () => {
    const storage = fakeStorage()
    vi.stubGlobal("localStorage", storage)
    expect(phoneWallpaper.save("nope")).toBe(false)
    expect(storage.data.size).toBe(0)
    storage.setItem(phoneWallpaper.key, "deleted-picture")
    expect(phoneWallpaper.read()).toBe(phoneWallpaper.fallbackId)
  })

  it("survives storage that throws", () => {
    const boom = () => {
      throw new Error("blocked")
    }
    vi.stubGlobal("localStorage", { getItem: boom, setItem: boom })
    expect(phoneWallpaper.read()).toBe(phoneWallpaper.fallbackId)
    expect(phoneWallpaper.save(portrait.id)).toBe(true)
  })
})
