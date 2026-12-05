import type { CSSProperties } from "react"
import { wallpapers } from "../../data/wallpapers"
import styles from "./Wallpaper.module.css"

/**
 * The lock and home screen photo, cover-fitted. Always the 1920 file (≤ 350 KB): on a phone
 * screen it's sharp enough, and the 2560 one (≤ 600 KB) costs a phone's data for little gain.
 * Decorative.
 */
export function Wallpaper({ id }: { id: string }) {
  const photo = wallpapers.find((w) => w.id === id) ?? wallpapers[0]
  if (!photo) return null
  const style = { backgroundImage: `url("${photo.src1920}")` } as CSSProperties
  return <div className={styles.wallpaper} style={style} data-wallpaper={photo.id} aria-hidden="true" />
}
