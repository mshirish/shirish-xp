import { useEffect, useState, type CSSProperties } from "react"
import { findWallpaper as byId, type Wallpaper as WallpaperDef } from "../../data/wallpapers"
import { useOsStore } from "../../store/os"
import styles from "./Wallpaper.module.css"
import { cx } from "../cx"

const layerStyle = (w: WallpaperDef): CSSProperties => ({
  backgroundImage: `image-set(url("${w.src1920}") 1x, url("${w.src2560}") 2x)`,
})

/** The file image-set will pick on this screen, so the crossfade can wait for it to decode. */
const pick = (w: WallpaperDef) => (window.devicePixelRatio > 1 ? w.src2560 : w.src1920)

/**
 * The desktop background. Only the current wallpaper is loaded; a new one fades in
 * over the old (300ms, instant with reduced motion) once its file has decoded.
 */
export function Wallpaper() {
  const wallpaperId = useOsStore((s) => s.wallpaperId)
  // Bottom to top. Usually one layer; two while a new wallpaper fades in.
  const [layers, setLayers] = useState<string[]>(() => [wallpaperId])
  const top = layers.at(-1)

  useEffect(() => {
    if (wallpaperId === top) return
    let cancelled = false
    const img = new Image()
    img.src = pick(byId(wallpaperId))
    const show = () => {
      if (!cancelled) setLayers((current) => [...current.filter((id) => id !== wallpaperId), wallpaperId])
    }
    img.decode().then(show, show)
    return () => {
      cancelled = true
    }
  }, [wallpaperId, top])

  return (
    <div className={styles.wallpaper} data-wallpaper data-wallpaper-id={top} aria-hidden="true">
      {layers.map((id, i) => (
        <div
          key={id}
          className={cx(styles.layer, i > 0 && styles.fadeIn)}
          style={layerStyle(byId(id))}
          // Once the new layer is fully in, drop the ones under it.
          onAnimationEnd={() => setLayers((current) => current.slice(current.indexOf(id)))}
        />
      ))}
    </div>
  )
}
