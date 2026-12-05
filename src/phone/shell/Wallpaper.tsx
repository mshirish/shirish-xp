import type { CSSProperties } from "react"
import { wallpapers } from "../../data/wallpapers"
import styles from "./Wallpaper.module.css"

/**
 * The lock and home screen photo, cover-fitted. The 1920 file is plenty for a phone at 1x–2x;
 * 3x screens get the 2560 one. Decorative.
 */
export function Wallpaper({ id }: { id: string }) {
  const photo = wallpapers.find((w) => w.id === id) ?? wallpapers[0]
  if (!photo) return null
  const style = {
    backgroundImage: `image-set(url("${photo.src1920}") 1x, url("${photo.src2560}") 3x)`,
  } as CSSProperties
  return <div className={styles.wallpaper} style={style} data-wallpaper={photo.id} aria-hidden="true" />
}
