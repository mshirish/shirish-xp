// npm run avatar: turns Shirish's profile photo (avatar-src/avatar.jpg|jpeg|png, git-ignored: it can
// carry EXIF/GPS) into square WebPs at 64, 128, 256 and 512 px in src/assets/avatar/, each ≤ 40 KB,
// with ALL metadata stripped. Every output is read back to prove it carries none.
import { existsSync } from "node:fs"
import { mkdir, writeFile } from "node:fs/promises"
import { fileURLToPath } from "node:url"
import sharp from "sharp"

const SRC_DIR = new URL("../avatar-src/", import.meta.url)
const OUT = new URL("../src/assets/avatar/", import.meta.url)
const SIZES = [64, 128, 256, 512]
const BUDGET = 40 * 1024

const source = ["avatar.jpg", "avatar.jpeg", "avatar.png"]
  .map((name) => fileURLToPath(new URL(name, SRC_DIR)))
  .find((path) => existsSync(path))
if (!source) throw new Error("No avatar-src/avatar.jpg, .jpeg or .png")

await mkdir(OUT, { recursive: true })
let total = 0
for (const size of SIZES) {
  // Rotate by EXIF orientation, crop to a centred square, then encode. Sharp writes no metadata
  // unless asked (no withMetadata/keepMetadata here); lower the quality until it fits the budget.
  let quality = 86
  let out
  do {
    out = await sharp(source)
      .rotate()
      .resize(size, size, { fit: "cover", position: "centre" })
      .webp({ quality, effort: 6 })
      .toBuffer()
    quality -= 6
  } while (out.length > BUDGET && quality > 30)
  if (out.length > BUDGET) throw new Error(`avatar-${size}.webp is ${out.length} bytes, over ${BUDGET}`)

  const path = fileURLToPath(new URL(`avatar-${size}.webp`, OUT))
  await writeFile(path, out)

  // Proof: read the file back; any metadata block fails the run.
  const meta = await sharp(path).metadata()
  const leftovers = ["exif", "icc", "xmp", "iptc"].filter((key) => meta[key])
  if (leftovers.length) throw new Error(`avatar-${size}.webp still has metadata: ${leftovers.join(", ")}`)
  if (meta.width !== size || meta.height !== size)
    throw new Error(`avatar-${size}.webp is ${meta.width}×${meta.height}`)

  total += out.length
  console.log(`avatar-${size}.webp  ${size}×${size}  ${(out.length / 1024).toFixed(1)} KB  (no metadata)`)
}
console.log(`total ${(total / 1024).toFixed(1)} KB`)
