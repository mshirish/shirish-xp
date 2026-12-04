// npm run videos: encodes the project videos for the site (ffmpeg and ffprobe on PATH).
//   video-src/<slug>/brag.mp4 (git-ignored source, any size)
//   → src/assets/projects/<slug>/video.mp4: 1280×720, H.264 CRF 26, yuv420p, +faststart,
//     AAC 128k only when the source has audio, at most 6 MB per 30 s.
// If CRF 26 is over budget, CRF goes up in steps of 2 until it fits (printed, so it's visible).
// Prints each video's size and whether it has audio (→ `hasAudio` in src/data/projects.ts).
import { execFileSync } from "node:child_process"
import { existsSync, mkdirSync, readdirSync, statSync } from "node:fs"
import { fileURLToPath } from "node:url"

const SRC = fileURLToPath(new URL("../video-src/", import.meta.url))
const OUT = fileURLToPath(new URL("../src/assets/projects/", import.meta.url))
const MB = 1024 * 1024
const BUDGET_PER_30S = 6 * MB

const probe = (file, args) => execFileSync("ffprobe", ["-v", "error", ...args, file], { encoding: "utf8" }).trim()

const slugs = readdirSync(SRC)
  .filter((d) => existsSync(`${SRC}${d}/brag.mp4`))
  .sort()
if (slugs.length === 0) throw new Error("No video-src/<slug>/brag.mp4 sources found")

for (const slug of slugs) {
  const input = `${SRC}${slug}/brag.mp4`
  const output = `${OUT}${slug}/video.mp4`
  mkdirSync(`${OUT}${slug}`, { recursive: true })

  const duration = Number(probe(input, ["-show_entries", "format=duration", "-of", "csv=p=0"]))
  const hasAudio = probe(input, ["-select_streams", "a", "-show_entries", "stream=index", "-of", "csv=p=0"]) !== ""
  const budget = (BUDGET_PER_30S * duration) / 30

  let crf = 26
  for (;;) {
    execFileSync("ffmpeg", [
      "-v",
      "error",
      "-y",
      "-i",
      input,
      "-vf",
      "scale=1280:720:flags=lanczos",
      "-c:v",
      "libx264",
      "-preset",
      "slow",
      "-crf",
      String(crf),
      "-pix_fmt",
      "yuv420p",
      ...(hasAudio ? ["-c:a", "aac", "-b:a", "128k"] : ["-an"]),
      "-movflags",
      "+faststart",
      output,
    ])
    const size = statSync(output).size
    if (size <= budget || crf >= 40) {
      const note = size > budget ? "  OVER BUDGET" : ""
      console.log(
        `${slug}: ${duration.toFixed(1)} s, ${(size / MB).toFixed(2)} MB (budget ${(budget / MB).toFixed(2)} MB), CRF ${crf}, audio ${hasAudio ? "yes" : "no"}${note}`,
      )
      break
    }
    crf += 2
  }
}
