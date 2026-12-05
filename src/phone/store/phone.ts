import { create } from "zustand"
import type { PhoneAppId } from "../../apps/appData"
import { phoneWallpaper } from "../../features/wallpapers/storage"
import { parsePhoneHash, takesSlug, type PhoneRoute } from "../nav/routes"

/** One screen in an app's navigation stack. The root is `{ name: "root" }`. */
export interface ScreenEntry {
  /** Unique for the session: React key, and tells a push from a pop. */
  key: number
  name: string
  /** A project or term, for detail screens (and the hash). */
  slug?: string
}

/** Where an app zooms from: the centre of its icon, in the content area's coordinates. */
export interface Origin {
  x: number
  y: number
}

export interface PhoneState {
  locked: boolean
  /** A deep link that arrived while locked; it opens on unlock. */
  pending: PhoneRoute | null
  /** The open app, or null on the home screen. */
  app: PhoneAppId | null
  /** The app last sent home, so focus can return to its icon. */
  lastApp: PhoneAppId | null
  /** Each app keeps its stack while closed, so reopening it returns to the same screen. */
  stacks: Partial<Record<PhoneAppId, ScreenEntry[]>>
  origin: Origin | null
  /** Lock and home screen wallpaper (its own choice, apart from the desktop's). */
  wallpaperId: string
  unlock: () => void
  /** Opens an app (and a detail screen for a slug). While locked it waits for unlock. */
  openRoute: (route: PhoneRoute, origin?: Origin) => void
  goHome: () => void
  /** Pushes a screen onto the open app's stack. */
  push: (name: string, slug?: string) => void
  /** Back: pops the open app's top screen (never its root). */
  pop: () => void
  setWallpaper: (id: string) => void
  /**
   * Starts over at the lock screen with this hash as the deep link (PhoneRoot calls it on every
   * mount, so switching to the phone mid-visit starts fresh, then opens the route). Keeps the wallpaper.
   */
  restart: (hash: string) => void
}

let nextKey = 1
const entry = (name: string, slug?: string): ScreenEntry => ({ key: nextKey++, name, ...(slug ? { slug } : {}) })

/** The route the open app is showing, or null at home: what the hash should say. */
export function currentRoute(state: Pick<PhoneState, "app" | "stacks">): PhoneRoute | null {
  if (!state.app) return null
  const top = state.stacks[state.app]?.at(-1)
  return top?.slug && takesSlug(state.app) ? { app: state.app, slug: top.slug } : { app: state.app }
}

function readHash(): string {
  return typeof window === "undefined" ? "" : window.location.hash
}

export const usePhoneStore = create<PhoneState>()((set, get) => ({
  locked: true,
  pending: parsePhoneHash(readHash()),
  app: null,
  lastApp: null,
  stacks: {},
  origin: null,
  wallpaperId: phoneWallpaper.read(),

  unlock() {
    if (!get().locked) return
    const { pending } = get()
    set({ locked: false, pending: null })
    if (pending) get().openRoute(pending)
  },

  openRoute(route, origin) {
    if (get().locked) {
      set({ pending: route })
      return
    }
    const { stacks } = get()
    const existing = stacks[route.app]
    const stack = route.slug
      ? [existing?.[0] ?? entry("root"), entry("detail", route.slug)]
      : (existing ?? [entry("root")])
    set({ app: route.app, origin: origin ?? null, stacks: { ...stacks, [route.app]: stack } })
  },

  goHome() {
    const { app } = get()
    if (app) set({ app: null, lastApp: app })
  },

  push(name, slug) {
    const { app, stacks } = get()
    if (!app) return
    set({ stacks: { ...stacks, [app]: [...(stacks[app] ?? [entry("root")]), entry(name, slug)] } })
  },

  pop() {
    const { app, stacks } = get()
    const stack = app && stacks[app]
    if (!stack || stack.length < 2) return
    set({ stacks: { ...stacks, [app]: stack.slice(0, -1) } })
  },

  restart(hash) {
    set({ locked: true, pending: parsePhoneHash(hash), app: null, lastApp: null, stacks: {}, origin: null })
  },

  setWallpaper(id) {
    if (phoneWallpaper.save(id)) set({ wallpaperId: id })
  },
}))
