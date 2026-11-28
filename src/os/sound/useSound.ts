import { playSound } from "./player"

export { playSound, unlockAudio } from "./player"
export type { SoundName } from "./sounds"

/** Hook form for components: `const play = useSound(); play("error")`. */
export function useSound() {
  return playSound
}
