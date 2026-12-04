import { beforeEach, describe, expect, it } from "vitest"
import type { AppId } from "../apps/registry"
import { TITLE_BAR_HEIGHT } from "../os/window/metrics"
import { CASCADE, createWindowsStore, MIN_VISIBLE_X, type AppMeta } from "./windows"

const DESK = { w: 1000, h: 700 }

// Fake metadata so tests don't depend on real sizes. `cmd` is non-singleton here
// to exercise that path; every real v1 app is a singleton.
const meta: { [A in AppId]: AppMeta<A> } = {
  about: { defaultSize: { w: 400, h: 300 }, minSize: { w: 200, h: 150 }, singleton: true },
  projects: { defaultSize: { w: 400, h: 300 }, minSize: { w: 200, h: 150 }, singleton: true },
  resume: { defaultSize: { w: 400, h: 300 }, minSize: { w: 200, h: 150 }, singleton: true },
  pictures: { defaultSize: { w: 400, h: 300 }, minSize: { w: 200, h: 150 }, singleton: true },
  contact: { defaultSize: { w: 1400, h: 900 }, minSize: { w: 200, h: 150 }, singleton: true },
  cmd: { defaultSize: { w: 400, h: 300 }, minSize: { w: 200, h: 150 }, singleton: false },
  glossary: { defaultSize: { w: 400, h: 300 }, minSize: { w: 200, h: 150 }, singleton: true },
  // Sized from its args, like the real Image Viewer: a "<w>x<h>" wallpaperId stands in for a photo.
  imageviewer: {
    defaultSize: { w: 400, h: 300 },
    minSize: { w: 200, h: 150 },
    openSize: (args) => {
      const [w = 600, h = 400] = (args?.wallpaperId ?? "600x400").split("x").map(Number)
      return { w, h }
    },
    singleton: true,
  },
}

let store: ReturnType<typeof createWindowsStore>
const s = () => store.getState()
const win = (id: string) => {
  const found = s().windows.find((w) => w.id === id)
  if (!found) throw new Error(`no window ${id}`)
  return found
}

beforeEach(() => {
  store = createWindowsStore((id) => meta[id], DESK)
})

describe("open", () => {
  it("opens the first window centred, active and on top", () => {
    const id = s().open("about")
    expect(win(id)).toMatchObject({ x: 300, y: 200, w: 400, h: 300, z: 1, minimized: false, maximized: false })
    expect(s().activeId).toBe(id)
  })

  it("cascades each new window 24px right and down from the last opened", () => {
    const a = s().open("about")
    const b = s().open("projects")
    const c = s().open("resume")
    expect(win(b).x - win(a).x).toBe(CASCADE)
    expect(win(b).y - win(a).y).toBe(CASCADE)
    expect(win(c)).toMatchObject({ x: win(a).x + 2 * CASCADE, y: win(a).y + 2 * CASCADE })
    expect(s().activeId).toBe(c)
  })

  it("clamps a cascaded window inside the desktop", () => {
    const a = s().open("about")
    store.getState().move(a, 590, 390) // bottom-right corner of the desktop
    const b = s().open("projects")
    expect(win(b).x + win(b).w).toBeLessThanOrEqual(DESK.w)
    expect(win(b).y + win(b).h).toBeLessThanOrEqual(DESK.h)
  })

  it("shrinks a window bigger than the desktop to fit", () => {
    const id = s().open("contact")
    expect(win(id)).toMatchObject({ x: 0, y: 0, w: DESK.w, h: DESK.h })
  })

  it("cascades from a maximized window's restore position", () => {
    const a = s().open("about")
    s().toggleMaximize(a)
    const b = s().open("projects")
    expect(win(b)).toMatchObject({ x: 300 + CASCADE, y: 200 + CASCADE })
  })

  it("focuses an existing singleton instead of opening a second one", () => {
    const a = s().open("about")
    s().open("projects")
    const again = s().open("about")
    expect(again).toBe(a)
    expect(s().windows.filter((w) => w.appId === "about")).toHaveLength(1)
    expect(s().activeId).toBe(a)
  })

  it("restores a minimized singleton and passes it the new args", () => {
    const id = s().open("projects")
    s().minimize(id)
    s().open("projects", { slug: "devpilot" })
    expect(win(id)).toMatchObject({ minimized: false, args: { slug: "devpilot" } })
    expect(s().activeId).toBe(id)
  })

  it("keeps existing args when a singleton is reopened without args", () => {
    const id = s().open("projects", { slug: "devpilot" })
    s().open("projects")
    expect(win(id).args).toEqual({ slug: "devpilot" })
  })

  it("opens another window for a non-singleton app", () => {
    const a = s().open("cmd")
    const b = s().open("cmd")
    expect(a).not.toBe(b)
    expect(s().windows).toHaveLength(2)
  })
})

describe("open with openSize", () => {
  it("sizes the window from its args and centres it, ignoring the cascade", () => {
    s().open("about")
    const id = s().open("imageviewer", { wallpaperId: "600x400" })
    expect(win(id)).toMatchObject({ w: 600, h: 400, x: (DESK.w - 600) / 2, y: (DESK.h - 400) / 2 })
  })

  it("keeps the window at least minSize and at most the desktop", () => {
    const small = s().open("imageviewer", { wallpaperId: "50x60" })
    expect(win(small)).toMatchObject({ w: 200, h: 150 })
    s().close(small)
    const big = s().open("imageviewer", { wallpaperId: "5000x5000" })
    expect(win(big)).toMatchObject({ w: DESK.w, h: DESK.h, x: 0, y: 0 })
  })

  it("re-opening the singleton with new args keeps its size (Previous / Next don't jump)", () => {
    const id = s().open("imageviewer", { wallpaperId: "600x400" })
    s().open("imageviewer", { wallpaperId: "300x700" })
    expect(win(id)).toMatchObject({ w: 600, h: 400, args: { wallpaperId: "300x700" } })
  })
})

describe("focus", () => {
  it("raises z with a monotonic counter and makes exactly one window active", () => {
    const a = s().open("about")
    const b = s().open("projects")
    s().focus(a)
    expect(win(a).z).toBeGreaterThan(win(b).z)
    expect(s().activeId).toBe(a)
    s().focus(b)
    expect(win(b).z).toBeGreaterThan(win(a).z)
    expect(s().activeId).toBe(b)
  })

  it("does not bump z when the active top window is focused again", () => {
    const a = s().open("about")
    const z = win(a).z
    s().focus(a)
    expect(win(a).z).toBe(z)
  })

  it("ignores unknown ids", () => {
    s().open("about")
    const before = s()
    s().focus("nope")
    expect(s().activeId).toBe(before.activeId)
  })
})

describe("minimize and the taskbar", () => {
  it("hides the window, keeps it in the list and passes focus to the next highest z", () => {
    const a = s().open("about")
    const b = s().open("projects")
    s().minimize(b)
    expect(win(b).minimized).toBe(true)
    expect(s().windows).toHaveLength(2)
    expect(s().activeId).toBe(a)
  })

  it("leaves no active window when everything is minimized", () => {
    const a = s().open("about")
    s().minimize(a)
    expect(s().activeId).toBeNull()
  })

  it("taskbar click on the active window minimizes it", () => {
    const a = s().open("about")
    s().taskbarClick(a)
    expect(win(a).minimized).toBe(true)
  })

  it("taskbar click on a minimized window restores and focuses it", () => {
    const a = s().open("about")
    const b = s().open("projects")
    s().minimize(a)
    s().taskbarClick(a)
    expect(win(a).minimized).toBe(false)
    expect(s().activeId).toBe(a)
    expect(win(a).z).toBeGreaterThan(win(b).z)
  })

  it("taskbar click on an inactive window focuses it", () => {
    const a = s().open("about")
    s().open("projects")
    s().taskbarClick(a)
    expect(s().activeId).toBe(a)
    expect(win(a).minimized).toBe(false)
  })
})

describe("toggleMaximize", () => {
  it("fills the desktop, remembers the rect and restores it", () => {
    const a = s().open("about")
    s().move(a, 120, 80)
    s().toggleMaximize(a)
    expect(win(a)).toMatchObject({ x: 0, y: 0, w: DESK.w, h: DESK.h, maximized: true })
    expect(win(a).restoreRect).toEqual({ x: 120, y: 80, w: 400, h: 300 })
    s().toggleMaximize(a)
    expect(win(a)).toMatchObject({ x: 120, y: 80, w: 400, h: 300, maximized: false, restoreRect: null })
  })

  it("focuses the window it maximizes", () => {
    const a = s().open("about")
    s().open("projects")
    s().toggleMaximize(a)
    expect(s().activeId).toBe(a)
  })

  it("ignores move and resize while maximized", () => {
    const a = s().open("about")
    s().toggleMaximize(a)
    s().move(a, 50, 50)
    s().resize(a, { x: 10, y: 10, w: 300, h: 200 })
    expect(win(a)).toMatchObject({ x: 0, y: 0, w: DESK.w, h: DESK.h })
  })
})

describe("close", () => {
  it("removes the window and passes focus to the next highest visible z", () => {
    const a = s().open("about")
    const b = s().open("projects")
    const c = s().open("resume")
    s().focus(a)
    s().close(a)
    expect(s().windows.map((w) => w.id)).toEqual([b, c])
    expect(s().activeId).toBe(c)
  })

  it("skips minimized windows when handing off focus", () => {
    const a = s().open("about")
    const b = s().open("projects")
    const c = s().open("resume")
    s().minimize(b)
    s().close(c)
    expect(s().activeId).toBe(a)
  })

  it("keeps the active window when an inactive one closes", () => {
    const a = s().open("about")
    const b = s().open("projects")
    s().close(a)
    expect(s().activeId).toBe(b)
  })

  it("clears the active window when the last one closes", () => {
    const a = s().open("about")
    s().close(a)
    expect(s().windows).toHaveLength(0)
    expect(s().activeId).toBeNull()
  })

  it("closeAll empties the desktop", () => {
    s().open("about")
    s().open("projects")
    s().closeAll()
    expect(s().windows).toHaveLength(0)
    expect(s().activeId).toBeNull()
  })
})

describe("move", () => {
  it("moves freely inside the desktop", () => {
    const a = s().open("about")
    s().move(a, 10, 20)
    expect(win(a)).toMatchObject({ x: 10, y: 20 })
  })

  it("keeps 80px of the title bar visible horizontally", () => {
    const a = s().open("about")
    s().move(a, -1000, 100)
    expect(win(a).x).toBe(MIN_VISIBLE_X - 400)
    s().move(a, 5000, 100)
    expect(win(a).x).toBe(DESK.w - MIN_VISIBLE_X)
  })

  it("keeps the title bar between the top of the screen and the taskbar", () => {
    const a = s().open("about")
    s().move(a, 100, -50)
    expect(win(a).y).toBe(0)
    s().move(a, 100, 5000)
    expect(win(a).y).toBe(DESK.h - TITLE_BAR_HEIGHT)
  })
})

describe("resize", () => {
  it("applies the new rect", () => {
    const a = s().open("about")
    s().resize(a, { x: 50, y: 60, w: 500, h: 350 })
    expect(win(a)).toMatchObject({ x: 50, y: 60, w: 500, h: 350 })
  })

  it("never goes below minSize", () => {
    const a = s().open("about")
    s().resize(a, { x: 50, y: 60, w: 10, h: 10 })
    expect(win(a)).toMatchObject({ w: 200, h: 150 })
  })
})

describe("setDesktopSize", () => {
  it("refits maximized windows and pulls others back into reach", () => {
    const a = s().open("about")
    const b = s().open("projects")
    s().toggleMaximize(a)
    s().move(b, 900, 600)
    s().setDesktopSize({ w: 800, h: 500 })
    expect(win(a)).toMatchObject({ x: 0, y: 0, w: 800, h: 500 })
    expect(win(b).x).toBeLessThanOrEqual(800 - MIN_VISIBLE_X)
    expect(win(b).y).toBeLessThanOrEqual(500 - TITLE_BAR_HEIGHT)
  })
})
