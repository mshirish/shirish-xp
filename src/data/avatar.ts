import avatar128 from "../assets/avatar/avatar-128.webp?no-inline"
import avatar256 from "../assets/avatar/avatar-256.webp?no-inline"
import avatar512 from "../assets/avatar/avatar-512.webp?no-inline"
import avatar64 from "../assets/avatar/avatar-64.webp?no-inline"

/**
 * Shirish's profile photo, from `npm run avatar` (scripts/avatar.mjs; the source is git-ignored).
 * Square WebPs with all metadata stripped. The one place the desktop, the phone and PlainSite get it.
 */
export const AVATAR_FILES: readonly { width: number; src: string }[] = [
  { width: 64, src: avatar64 },
  { width: 128, src: avatar128 },
  { width: 256, src: avatar256 },
  { width: 512, src: avatar512 },
]

/** Every size as a `srcset` with width descriptors. */
export const avatarSrcSet = AVATAR_FILES.map((f) => `${f.src} ${f.width}w`).join(", ")

export interface AvatarImage {
  src: string
  srcSet: string
  sizes: string
  width: number
  height: number
}

/**
 * The attributes for the photo shown at `size` CSS px: the full srcset, `sizes` so the browser
 * picks for its pixel ratio, and a `src` sharp at 2× (the smallest file at least twice the size).
 */
export function avatarImage(size: number): AvatarImage {
  const file = AVATAR_FILES.find((f) => f.width >= size * 2) ?? AVATAR_FILES.at(-1)!
  return { src: file.src, srcSet: avatarSrcSet, sizes: `${size}px`, width: size, height: size }
}
