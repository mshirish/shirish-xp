// @ts-check
// Which releases to delete from s3://<bucket>/releases/. Keeps the newest `keep` releases (by
// when their index.html, uploaded last, landed) and always the ones a pointer names (prod,
// staging, prod-previous) and the placeholder.
//
// CLI (release.yml): aws s3api list-objects-v2 … --output json | node scripts/release/prune.mjs <keep> <id>…
// reads [[key, lastModified], …] on stdin and prints one release id per line to delete.
import { readFileSync } from "node:fs"
import { fileURLToPath } from "node:url"

/**
 * @param {[string, string][]} indexes `releases/<id>/index.html` keys with their LastModified.
 * @param {string[]} pinned Release ids that must stay whatever their age.
 * @param {number} keep How many of the newest releases to keep.
 * @returns {string[]} Release ids to delete, oldest first.
 */
export function releasesToPrune(indexes, pinned, keep) {
  const releases = indexes
    .map(([key, modified]) => ({ id: /^releases\/([^/]+)\/index\.html$/.exec(key)?.[1], time: Date.parse(modified) }))
    .filter((r) => r.id !== undefined && r.id !== "placeholder" && !Number.isNaN(r.time))
    .sort((a, b) => b.time - a.time || (a.id ?? "").localeCompare(b.id ?? ""))
  const keepIds = new Set([...releases.slice(0, keep).map((r) => r.id), ...pinned])
  return releases
    .filter((r) => !keepIds.has(r.id))
    .map((r) => /** @type {string} */ (r.id))
    .reverse()
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const [keep, ...pinned] = process.argv.slice(2)
  const count = Number(keep)
  if (!Number.isInteger(count) || count < 1) throw new Error("usage: prune.mjs <keep ≥ 1> <pinned id>…")
  const indexes = JSON.parse(readFileSync(0, "utf8") || "null") ?? []
  for (const id of releasesToPrune(indexes, pinned.filter(Boolean), count)) console.log(id)
}
