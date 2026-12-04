// npm run wallpapers: turns the photos in wallpapers-src/ (git-ignored, "NN Title.jpg|jpeg|png")
// into the WebP files the site ships, and generates src/data/wallpapers.ts from them.
//
// - NN sets the order (01 is the default wallpaper; equal numbers sort by title). The title is the
//   rest of the file name, exactly as written; the id is its slug (photo-NN if that's empty).
// - Each photo is rotated by its EXIF orientation, then written with NO metadata (no EXIF, GPS,
//   camera, XMP or ICC); every output is read back to prove it.
// - Outputs, long edge never upscaled (CLAUDE.md → Performance):
//     <id>-1920.webp   ≤ 350 KB   desktop at 1x
//     <id>-2560.webp   ≤ 600 KB   desktop at 2x
//     <id>-thumb.webp  ≤  30 KB   480px long edge, My Pictures thumbnails
// - Old *.webp files that no source produces any more are deleted.
// - Prints each photo's output size and the total.
import { readdir, readFile, unlink, writeFile } from "node:fs/promises"
import { fileURLToPath } from "node:url"
import sharp from "sharp"

const SRC = new URL("../wallpapers-src/", import.meta.url)
const OUT = new URL("../src/assets/wallpaper/", import.meta.url)
const DATA = new URL("../src/data/wallpapers.ts", import.meta.url)
const SOURCE = /^(\d{1,3}) (.*)\.(jpe?g|png)$/i
const KB = 1024
const MB = KB * KB
const TOTAL_WARNING = 15 * MB

const OUTPUTS = [
  { suffix: "1920", size: 1920, budget: 350 * KB },
  { suffix: "2560", size: 2560, budget: 600 * KB },
  { suffix: "thumb", size: 480, budget: 30 * KB },
]

const slug = (title) =>
  title
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")

/**
 * Highest WebP quality (82 down to 22) whose output fits the budget. A photo too detailed to fit
 * even then is shrunk 10% at a time (logged as `scaled`). Rotated upright, no metadata.
 */
async function encode(input, size, budget) {
  for (let scale = 1; scale >= 0.5; scale = Math.round((scale - 0.1) * 10) / 10) {
    const box = Math.round(size * scale)
    for (let quality = 82; quality >= 22; quality -= 6) {
      const data = await sharp(input)
        .rotate() // apply the EXIF orientation to the pixels
        .resize({ width: box, height: box, fit: "inside", withoutEnlargement: true })
        .webp({ quality, effort: 6 })
        .toBuffer() // sharp writes no metadata unless asked (no withMetadata/keepMetadata here)
      if (data.length <= budget) return { data, quality, scale }
    }
  }
  throw new Error(`can't fit ${size}px under ${budget / KB} KB even at half size`)
}

/** Fails if a WebP file carries any metadata. */
async function assertNoMetadata(path) {
  const meta = await sharp(path).metadata()
  const found = ["exif", "icc", "iptc", "xmp", "tifftagPhotoshop"].filter((key) => meta[key])
  // Belt and braces: WebP keeps metadata in EXIF / XMP / ICCP chunks of the RIFF container.
  const bytes = await readFile(path)
  for (const chunk of ["EXIF", "XMP ", "ICCP"])
    if (bytes.includes(Buffer.from(chunk, "latin1"))) found.push(`${chunk.trim()} chunk`)
  if (found.length) throw new Error(`${path} still has metadata: ${found.join(", ")}`)
  return meta
}

const sources = (await readdir(SRC))
  .map((file) => {
    const m = file.match(SOURCE)
    return m && { file, order: Number(m[1]), title: m[2].trim() }
  })
  .filter(Boolean)
  .sort((a, b) => a.order - b.order || a.title.localeCompare(b.title))
if (sources.length === 0) throw new Error('No "NN Title.jpg|jpeg|png" photos in wallpapers-src/')

const pictures = []
const seen = new Set()
let total = 0
for (const { file, order, title } of sources) {
  const id = slug(title) || `photo-${String(order).padStart(2, "0")}`
  if (seen.has(id)) throw new Error(`Two photos have the id "${id}"; rename one`)
  seen.add(id)

  const input = fileURLToPath(new URL(file, SRC))
  const sizes = {}
  const parts = []
  for (const out of OUTPUTS) {
    const { data, quality, scale } = await encode(input, out.size, out.budget)
    await writeFile(new URL(`${id}-${out.suffix}.webp`, OUT), data)
    sizes[out.suffix] = data.length
    total += data.length
    parts.push(
      `${out.suffix} ${(data.length / KB).toFixed(0)} KB q${quality}${scale < 1 ? ` scaled ${Math.round(scale * 100)}%` : ""}`,
    )
  }
  // Dimensions of the largest output, upright.
  const { width, height } = await sharp(fileURLToPath(new URL(`${id}-2560.webp`, OUT))).metadata()
  const orientation = height > width ? "portrait" : "landscape"
  const bytes = Object.values(sizes).reduce((a, b) => a + b, 0)
  pictures.push({ id, title, width, height, orientation, bytes })
  console.log(
    `${id.padEnd(24)} ${`${width}×${height}`.padEnd(10)} ${orientation.padEnd(9)} ${(bytes / KB).toFixed(0).padStart(5)} KB  (${parts.join(", ")})`,
  )
}

// Prove the metadata is gone: read every output back (the first one is also printed).
for (const p of pictures) {
  for (const out of OUTPUTS) {
    const meta = await assertNoMetadata(fileURLToPath(new URL(`${p.id}-${out.suffix}.webp`, OUT)))
    if (p === pictures[0] && out.suffix === "1920") {
      console.log(
        `\nMetadata check, ${p.id}-1920.webp: exif=${!!meta.exif} xmp=${!!meta.xmp} icc=${!!meta.icc} iptc=${!!meta.iptc} → none`,
      )
    }
  }
}
console.log(`All ${pictures.length * OUTPUTS.length} outputs checked: no EXIF, GPS, XMP, IPTC or ICC metadata.`)

// Remove outputs no source produces any more (old pictures, the retired 3840 size).
const keep = new Set(pictures.flatMap((p) => OUTPUTS.map((o) => `${p.id}-${o.suffix}.webp`)))
const removed = []
for (const f of await readdir(OUT)) {
  if (f.endsWith(".webp") && !keep.has(f)) {
    await unlink(new URL(f, OUT))
    removed.push(f)
  }
}
if (removed.length) console.log(`Removed ${removed.length} old outputs: ${removed.join(", ")}`)

// src/data/wallpapers.ts
const ident = (id) => id.replace(/-([a-z0-9])/g, (_, c) => c.toUpperCase()).replace(/^(\d)/, "p$1")
const imports = pictures
  .flatMap((p) =>
    OUTPUTS.map(
      (o) =>
        `import ${ident(p.id)}${o.suffix === "thumb" ? "Thumb" : o.suffix} from "../assets/wallpaper/${p.id}-${o.suffix}.webp"`,
    ),
  )
  .join("\n")
const entries = pictures
  .map(
    (p) => `  {
    id: ${JSON.stringify(p.id)},
    title: ${JSON.stringify(p.title)},
    width: ${p.width},
    height: ${p.height},
    orientation: "${p.orientation}",
    src1920: ${ident(p.id)}1920,
    src2560: ${ident(p.id)}2560,
    thumb: ${ident(p.id)}Thumb,
  },`,
  )
  .join("\n")

await writeFile(
  DATA,
  `// Generated by \`npm run wallpapers\` from the photos in wallpapers-src/ (git-ignored). Don't edit by hand.
${imports}

export interface Wallpaper {
  /** Stable id (a slug of the title): saved in localStorage, used by cmd \`wallpaper\` and Image Viewer args. */
  id: string
  title: string
  /** Size of the largest file (\`src2560\`), shown in My Pictures → Details. */
  width: number
  height: number
  /** Portrait photos show in My Pictures and the Image Viewer but can't be the desktop background. */
  orientation: "landscape" | "portrait"
  credit?: string
  /** 1920px long edge: desktop at 1x */
  src1920: string
  /** 2560px long edge: desktop at 2x (a smaller photo keeps its own size) */
  src2560: string
  /** 480px long edge, for My Pictures */
  thumb: string
}

/** My Pictures, in order. The first landscape one is the default desktop background. */
export const wallpapers: Wallpaper[] = [
${entries}
]

/** Only landscape photos can be the desktop background. */
export const canBeBackground = (w: Wallpaper) => w.orientation === "landscape"

/** Pictures that can be the desktop background, in order (cmd \`wallpaper\` numbers these). */
export const backgrounds = wallpapers.filter(canBeBackground)

export const DEFAULT_WALLPAPER_ID = backgrounds[0]!.id

/** The wallpaper with this id, or the default. */
export function findWallpaper(id: string): Wallpaper {
  return wallpapers.find((w) => w.id === id) ?? backgrounds[0]!
}

/** 1920 at 1x, 2560 at 2x: the desktop's image-set, and the preload's srcset. */
export const wallpaperSrcSet = (w: Wallpaper) => \`\${w.src1920} 1x, \${w.src2560} 2x\`
`,
)

if (pictures[0].orientation !== "landscape")
  console.warn(
    `\nWARNING: ${pictures[0].id} (number 01) is portrait; the default is the first landscape photo instead.`,
  )
console.log(`\nTotal: ${(total / MB).toFixed(2)} MB for ${pictures.length} photos.`)
if (total > TOTAL_WARNING) {
  const largest = [...pictures].sort((a, b) => b.bytes - a.bytes).slice(0, 8)
  console.log(
    `Over ${TOTAL_WARNING / MB} MB. Largest: ${largest.map((p) => `${p.id} ${(p.bytes / KB).toFixed(0)} KB`).join(", ")}`,
  )
}
