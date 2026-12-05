/// <reference types="node" />
import { readFileSync } from "node:fs"
import { fileURLToPath } from "node:url"
import { describe, expect, it } from "vitest"
import { projects } from "./projects"

/** A video's length in seconds, from the MP4's `mvhd` box (movie header). */
function mp4Duration(file: string): number {
  const buf = readFileSync(file)
  const at = buf.indexOf("mvhd")
  if (at < 0) throw new Error(`${file}: no mvhd box`)
  const version = buf[at + 4]
  // Version 0: 32-bit times; version 1: 64-bit (timescale sits after two 64-bit dates).
  const timescale = version === 1 ? buf.readUInt32BE(at + 24) : buf.readUInt32BE(at + 16)
  const duration = version === 1 ? Number(buf.readBigUInt64BE(at + 28)) : buf.readUInt32BE(at + 20)
  return duration / timescale
}

describe("project videos", () => {
  // The phone shows `video.duration` on the banner without loading the video, so it must be right.
  for (const project of projects.filter((p) => p.video)) {
    it(`${project.slug}: the duration matches the file`, () => {
      const file = fileURLToPath(new URL(`../assets/projects/${project.slug}/video.mp4`, import.meta.url))
      expect(project.video!.duration).toBe(Math.round(mp4Duration(file)))
    })
  }
})
