import { backgrounds, wallpapers, type Wallpaper } from "../../data/wallpapers"

/**
 * A saved wallpaper choice: one localStorage key, the photos it may hold, and the fallback.
 * Storage can be missing or throw (private mode), so every access is guarded.
 */
export interface WallpaperChoice {
  key: string
  fallbackId: string
  /** True for an id this choice accepts. */
  accepts: (id: string) => boolean
  /** A known id, or the fallback for anything else (missing, renamed, tampered with). */
  resolve: (id: string | null | undefined) => string
  /** The saved id, resolved. */
  read: () => string
  /** Saves an id. Returns false (and saves nothing) for an id this choice doesn't accept. */
  save: (id: string) => boolean
}

function wallpaperChoice(key: string, allowed: readonly Wallpaper[]): WallpaperChoice {
  const first = allowed[0]
  if (!first) throw new Error(`No wallpapers allowed for ${key}`)
  const fallbackId = first.id
  const accepts = (id: string) => allowed.some((w) => w.id === id)
  const resolve = (id: string | null | undefined) => (id && accepts(id) ? id : fallbackId)

  return {
    key,
    fallbackId,
    accepts,
    resolve,
    read() {
      try {
        return resolve(globalThis.localStorage?.getItem(key))
      } catch {
        return fallbackId
      }
    },
    save(id) {
      if (!accepts(id)) return false
      try {
        globalThis.localStorage?.setItem(key, id)
      } catch {
        // Not saved; the background still changes for this visit.
      }
      return true
    },
  }
}

/** The desktop background: landscape photos only, default the first landscape one. */
export const desktopWallpaper = wallpaperChoice("shirish-xp:wallpaper", backgrounds)

/** The phone's lock and home wallpaper: any photo, default the first. Stored apart from the desktop's. */
export const phoneWallpaper = wallpaperChoice("shirish-os:wallpaper", wallpapers)
