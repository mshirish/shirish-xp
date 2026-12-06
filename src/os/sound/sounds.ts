// ?no-inline: the files are small enough that Vite would inline them as data: URLs, which the
// Content-Security-Policy's media-src 'self' blocks. As files they load from 'self'.
import balloon from "../../assets/sounds/balloon.mp3?no-inline"
import error from "../../assets/sounds/error.mp3?no-inline"
import shutdown from "../../assets/sounds/shutdown.mp3?no-inline"
import startup from "../../assets/sounds/startup.mp3?no-inline"

/** The sound registry. Files and their licences: src/assets/sounds/CREDITS.md. */
export const sounds = { startup, balloon, error, shutdown } as const

export type SoundName = keyof typeof sounds
