// npm run wallpapers: turns the source wallpapers in src/assets/wallpaper/ (NN-<id>.jpg|png,
// git-ignored) into the WebP files the site ships, each under its size budget
// (CLAUDE.md → Performance):
//   <id>-1920.webp  ≤ 400 KB   desktop at 1x
//   <id>-3840.webp  ≤ 900 KB   desktop at 2x (never upscaled: a smaller source keeps its width)
//   <id>-thumb.webp ≤  40 KB   480px wide, My Pictures thumbnails
// Prints each picture's id and size so src/data/wallpapers.ts can be checked against it.
import { readdir, writeFile } from "node:fs/promises"
import { fileURLToPath } from "node:url"
import sharp from "sharp"

const DIR = new URL("../src/assets/wallpaper/", import.meta.url)
const SOURCE = /^(\d{2})-([a-z0-9-]+)\.(jpe?g|png)$/i
const KB = 1024

const OUTPUTS = [
  { suffix: "1920", width: 1920, budget: 400 * KB },
  { suffix: "3840", width: 3840, budget: 900 * KB },
  { suffix: "thumb", width: 480, budget: 40 * KB },
]

/** Highest WebP quality (from 82 down) that fits the budget. */
async function encode(input, width, budget) {
  for (let quality = 82; quality >= 40; quality -= 6) {
    const data = await sharp(input).resize({ width, withoutEnlargement: true }).webp({ quality, effort: 6 }).toBuffer()
    if (data.length <= budget) return { data, quality }
  }
  throw new Error(`can't fit ${width}px under ${budget / KB} KB even at quality 40`)
}

const files = (await readdir(DIR)).filter((f) => SOURCE.test(f)).sort()
if (files.length === 0) throw new Error("No NN-<id>.jpg|png sources in src/assets/wallpaper/")

for (const file of files) {
  const [, , id] = file.match(SOURCE)
  const input = fileURLToPath(new URL(file, DIR))
  const { width, height } = await sharp(input).metadata()
  const parts = []
  for (const out of OUTPUTS) {
    const { data, quality } = await encode(input, out.width, out.budget)
    await writeFile(new URL(`${id}-${out.suffix}.webp`, DIR), data)
    parts.push(`${out.suffix} ${(data.length / KB).toFixed(0)} KB (q${quality})`)
  }
  console.log(`${id}: source ${width}×${height} → ${parts.join(", ")}`)
}
