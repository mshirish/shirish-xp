import { create } from "zustand"
import { backgrounds, DEFAULT_WALLPAPER_ID } from "../data/wallpapers"

/** The shell's top-level phases. App.tsx renders one screen per phase. */
export type Phase = "boot" | "login" | "desktop" | "shutdown"

export type OsAction = "finishBoot" | "logIn" | "logOff" | "shutDown" | "restart"

/** Allowed transitions. Anything not listed is ignored. */
export const transitions: Record<OsAction, { from: readonly Phase[]; to: Phase }> = {
  finishBoot: { from: ["boot"], to: "login" },
  logIn: { from: ["login"], to: "desktop" },
  logOff: { from: ["desktop"], to: "login" },
  shutDown: { from: ["desktop"], to: "shutdown" },
  restart: { from: ["shutdown"], to: "boot" },
}

/**
 * Boot is skipped when the visitor prefers reduced motion or arrives on a
 * deep link (`#/projects/...`): they still see login, just not the boot screen.
 */
export function initialPhase(env: { reducedMotion: boolean; hash: string }): Phase {
  if (env.reducedMotion || env.hash.startsWith("#/")) return "login"
  return "boot"
}

function readEnv() {
  if (typeof window === "undefined") return { reducedMotion: false, hash: "" }
  return {
    reducedMotion: window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false,
    hash: window.location.hash,
  }
}

export const MUTED_KEY = "shirish-xp:muted"

/** Reads the saved mute choice. Storage can be missing or throw (private mode). */
export function readMuted(): boolean {
  try {
    return globalThis.localStorage?.getItem(MUTED_KEY) === "1"
  } catch {
    return false
  }
}

function saveMuted(muted: boolean) {
  try {
    globalThis.localStorage?.setItem(MUTED_KEY, muted ? "1" : "0")
  } catch {
    // Not saved; the choice still applies for this visit.
  }
}

export const WALLPAPER_KEY = "shirish-xp:wallpaper"

/** A known wallpaper id, or the default for anything else (missing, renamed, tampered with). */
export function resolveWallpaperId(id: string | null | undefined): string {
  return backgrounds.some((w) => w.id === id) ? id! : DEFAULT_WALLPAPER_ID
}

/** Reads the saved wallpaper. Storage can be missing or throw (private mode). */
export function readWallpaperId(): string {
  try {
    return resolveWallpaperId(globalThis.localStorage?.getItem(WALLPAPER_KEY))
  } catch {
    return DEFAULT_WALLPAPER_ID
  }
}

function saveWallpaperId(id: string) {
  try {
    globalThis.localStorage?.setItem(WALLPAPER_KEY, id)
  } catch {
    // Not saved; the background still changes for this visit.
  }
}

interface OsState {
  phase: Phase
  muted: boolean
  /** Desktop background, from src/data/wallpapers.ts */
  wallpaperId: string
  /** The welcome balloon shows once per session (page load). */
  balloonShown: boolean
  finishBoot: () => void
  logIn: () => void
  logOff: () => void
  shutDown: () => void
  restart: () => void
  toggleMute: () => void
  /** Sets and saves the desktop background. Unknown ids and portrait photos are ignored. */
  setWallpaper: (id: string) => void
  markBalloonShown: () => void
}

export const useOsStore = create<OsState>()((set, get) => {
  const go = (action: OsAction) => () => {
    const { from, to } = transitions[action]
    if (from.includes(get().phase)) set({ phase: to })
  }

  return {
    phase: initialPhase(readEnv()),
    muted: readMuted(),
    wallpaperId: readWallpaperId(),
    balloonShown: false,
    finishBoot: go("finishBoot"),
    logIn: go("logIn"),
    logOff: go("logOff"),
    shutDown: go("shutDown"),
    restart: go("restart"),
    toggleMute() {
      const muted = !get().muted
      saveMuted(muted)
      set({ muted })
    },
    setWallpaper(id) {
      if (!backgrounds.some((w) => w.id === id)) return
      saveWallpaperId(id)
      set({ wallpaperId: id })
    },
    markBalloonShown() {
      set({ balloonShown: true })
    },
  }
})
