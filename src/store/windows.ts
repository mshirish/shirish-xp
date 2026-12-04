import { create } from "zustand"
import { appsById, type AppArgs, type AppId, type Size } from "../apps/registry"
import { TITLE_BAR_HEIGHT } from "../os/window/metrics"

export interface Rect {
  x: number
  y: number
  w: number
  h: number
}

export interface WindowState extends Rect {
  id: string
  appId: AppId
  args?: AppArgs
  /** Stacking order; higher is on top. From a monotonic counter. */
  z: number
  minimized: boolean
  maximized: boolean
  /** Position and size to return to when un-maximizing. */
  restoreRect: Rect | null
}

/** The parts of an app definition the window manager needs. */
export interface AppMeta<A extends AppId = AppId> {
  defaultSize: Size
  minSize: Size
  /** Size for a new window from its args; such a window opens centred instead of cascaded. */
  openSize?: (args: AppArgs<A> | undefined, desktop: Size) => Size
  singleton: boolean
}

/** Looks up an app's metadata; `getApp("imageviewer")` is typed for that app's args. */
export type GetApp = <A extends AppId>(id: A) => AppMeta<A>

/** New windows open this far right and down from the last one opened. */
export const CASCADE = 24
/** A dragged window keeps at least this much of its title bar on screen horizontally. */
export const MIN_VISIBLE_X = 80

export interface WindowsState {
  windows: WindowState[]
  activeId: string | null
  /** The area above the taskbar. Kept in sync by WindowLayer. */
  desktop: Size
  zTop: number
  nextId: number
  /** Opens an app (or focuses a singleton's window). Returns the window id. */
  open: <A extends AppId>(appId: A, args?: AppArgs<A>) => string
  focus: (id: string) => void
  minimize: (id: string) => void
  /** Taskbar rule: active → minimize; inactive or minimized → restore + focus. */
  taskbarClick: (id: string) => void
  toggleMaximize: (id: string) => void
  close: (id: string) => void
  closeAll: () => void
  move: (id: string, x: number, y: number) => void
  resize: (id: string, rect: Rect) => void
  setDesktopSize: (size: Size) => void
}

const clamp = (value: number, min: number, max: number) => Math.min(Math.max(value, min), max)

/** Keeps the title bar reachable: 80px visible horizontally, top ≥ 0, title bar above the taskbar. */
function clampToViewport(x: number, y: number, w: number, desktop: Size) {
  return {
    x: clamp(x, MIN_VISIBLE_X - w, desktop.w - MIN_VISIBLE_X),
    y: clamp(y, 0, Math.max(0, desktop.h - TITLE_BAR_HEIGHT)),
  }
}

/** The visible window with the highest z, or null. */
function topVisible(windows: WindowState[]): string | null {
  let top: WindowState | null = null
  for (const win of windows) {
    if (!win.minimized && (!top || win.z > top.z)) top = win
  }
  return top?.id ?? null
}

const DEFAULT_DESKTOP: Size = { w: 1280, h: 770 }

export function createWindowsStore(getApp: GetApp, desktop: Size = DEFAULT_DESKTOP) {
  return create<WindowsState>()((set, get) => {
    const patch = (id: string, fn: (win: WindowState) => Partial<WindowState>) =>
      set((s) => ({ windows: s.windows.map((win) => (win.id === id ? { ...win, ...fn(win) } : win)) }))

    const find = (id: string) => get().windows.find((win) => win.id === id)

    return {
      windows: [],
      activeId: null,
      desktop,
      zTop: 0,
      nextId: 1,

      open<A extends AppId>(appId: A, args?: AppArgs<A>) {
        const app = getApp(appId)
        const s = get()

        if (app.singleton) {
          const existing = s.windows.find((win) => win.appId === appId)
          if (existing) {
            if (args !== undefined) patch(existing.id, () => ({ args }))
            get().focus(existing.id)
            return existing.id
          }
        }

        const desk = s.desktop
        const wanted = app.openSize?.(args, desk)
        const size = wanted
          ? { w: Math.max(wanted.w, app.minSize.w), h: Math.max(wanted.h, app.minSize.h) }
          : app.defaultSize
        const w = Math.min(size.w, desk.w)
        const h = Math.min(size.h, desk.h)

        // Sized-to-content windows (the Image Viewer) open centred; the rest cascade.
        const last = wanted ? null : s.windows.at(-1)
        const anchor = last ? (last.restoreRect ?? last) : null
        const x = anchor ? anchor.x + CASCADE : Math.round((desk.w - w) / 2)
        const y = anchor ? anchor.y + CASCADE : Math.round((desk.h - h) / 2)

        const id = `${appId}-${s.nextId}`
        const z = s.zTop + 1
        const win: WindowState = {
          id,
          appId,
          args,
          x: clamp(x, 0, desk.w - w),
          y: clamp(y, 0, desk.h - h),
          w,
          h,
          z,
          minimized: false,
          maximized: false,
          restoreRect: null,
        }
        set({ windows: [...s.windows, win], activeId: id, zTop: z, nextId: s.nextId + 1 })
        return id
      },

      focus(id) {
        const s = get()
        const win = find(id)
        if (!win) return
        if (s.activeId === id && !win.minimized && win.z === s.zTop) return
        const z = s.zTop + 1
        set({
          zTop: z,
          activeId: id,
          windows: s.windows.map((w) => (w.id === id ? { ...w, z, minimized: false } : w)),
        })
      },

      minimize(id) {
        set((s) => {
          const windows = s.windows.map((w) => (w.id === id ? { ...w, minimized: true } : w))
          return { windows, activeId: s.activeId === id ? topVisible(windows) : s.activeId }
        })
      },

      taskbarClick(id) {
        const s = get()
        const win = find(id)
        if (!win) return
        if (s.activeId === id && !win.minimized) s.minimize(id)
        else s.focus(id)
      },

      toggleMaximize(id) {
        const win = find(id)
        if (!win) return
        if (win.maximized) {
          patch(id, (w) => ({ ...(w.restoreRect ?? {}), maximized: false, restoreRect: null }))
        } else {
          const desk = get().desktop
          patch(id, (w) => ({
            restoreRect: { x: w.x, y: w.y, w: w.w, h: w.h },
            x: 0,
            y: 0,
            w: desk.w,
            h: desk.h,
            maximized: true,
          }))
        }
        get().focus(id)
      },

      close(id) {
        set((s) => {
          const windows = s.windows.filter((w) => w.id !== id)
          return { windows, activeId: s.activeId === id ? topVisible(windows) : s.activeId }
        })
      },

      closeAll() {
        set({ windows: [], activeId: null })
      },

      move(id, x, y) {
        const win = find(id)
        if (!win || win.maximized) return
        patch(id, (w) => clampToViewport(x, y, w.w, get().desktop))
      },

      resize(id, rect) {
        const win = find(id)
        if (!win || win.maximized) return
        const { minSize } = getApp(win.appId)
        const w = Math.max(Math.round(rect.w), minSize.w)
        const h = Math.max(Math.round(rect.h), minSize.h)
        patch(id, () => ({ w, h, ...clampToViewport(rect.x, rect.y, w, get().desktop) }))
      },

      setDesktopSize(size) {
        set((s) => ({
          desktop: size,
          windows: s.windows.map((w) =>
            w.maximized
              ? { ...w, x: 0, y: 0, w: size.w, h: size.h }
              : { ...w, ...clampToViewport(w.x, w.y, w.w, size) },
          ),
        }))
      },
    }
  })
}

export const useWindowsStore = createWindowsStore((id) => appsById[id])
