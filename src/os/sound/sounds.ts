import balloon from "../../assets/sounds/balloon.mp3"
import error from "../../assets/sounds/error.mp3"
import shutdown from "../../assets/sounds/shutdown.mp3"
import startup from "../../assets/sounds/startup.mp3"

/** The sound registry. Files and their licences: src/assets/sounds/CREDITS.md. */
export const sounds = { startup, balloon, error, shutdown } as const

export type SoundName = keyof typeof sounds
