import { create } from "zustand"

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

interface OsState {
  phase: Phase
  finishBoot: () => void
  logIn: () => void
  logOff: () => void
  shutDown: () => void
  restart: () => void
}

export const useOsStore = create<OsState>()((set, get) => {
  const go = (action: OsAction) => () => {
    const { from, to } = transitions[action]
    if (from.includes(get().phase)) set({ phase: to })
  }

  return {
    phase: initialPhase(readEnv()),
    finishBoot: go("finishBoot"),
    logIn: go("logIn"),
    logOff: go("logOff"),
    shutDown: go("shutDown"),
    restart: go("restart"),
  }
})
