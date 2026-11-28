import { useOsStore } from "../../store/os"
import { sounds, type SoundName } from "./sounds"

const cache = new Map<SoundName, HTMLAudioElement>()
const lastPlayed = new Map<SoundName, number>()
let unlocked = false

/** Ignore a repeat of the same sound within this window (e.g. React StrictMode effects). */
const REPEAT_GUARD_MS = 300

function audioFor(name: SoundName): HTMLAudioElement {
  let audio = cache.get(name)
  if (!audio) {
    audio = new Audio(sounds[name])
    audio.preload = "auto"
    cache.set(name, audio)
  }
  return audio
}

/**
 * Call from the login click: that click is the first user gesture, so audio may
 * play from then on. Also preloads every sound.
 */
export function unlockAudio() {
  unlocked = true
  for (const name of Object.keys(sounds) as SoundName[]) audioFor(name).load()
}

/** Plays a sound unless muted or before the first gesture. Never throws. */
export function playSound(name: SoundName) {
  if (!unlocked || useOsStore.getState().muted) return
  const now = Date.now()
  if (now - (lastPlayed.get(name) ?? 0) < REPEAT_GUARD_MS) return
  lastPlayed.set(name, now)
  try {
    const audio = audioFor(name)
    audio.currentTime = 0
    void audio.play().catch(() => {})
  } catch {
    // Audio unsupported; stay silent.
  }
}
