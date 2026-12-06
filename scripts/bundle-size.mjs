// Fails when the initial JS (what index.html loads before anything else: the entry script and
// the chunks it modulepreloads) passes the budget in CLAUDE.md → Performance: 200 KB gzipped.
// Usage: node scripts/bundle-size.mjs [outDir]   (after npm run build; CI runs it)
import { readFile } from "node:fs/promises"
import { gzipSync } from "node:zlib"

const BUDGET_KB = 200
const outDir = process.argv[2] ?? "dist"
const html = await readFile(new URL(`../${outDir}/index.html`, import.meta.url), "utf8")

const urls = [
  ...html.matchAll(/<script type="module"[^>]* src="([^"]+)"/g),
  ...html.matchAll(/<link rel="modulepreload"[^>]* href="([^"]+)"/g),
].map((m) => m[1])
if (urls.length === 0) throw new Error(`${outDir}/index.html loads no module scripts`)

let total = 0
for (const url of new Set(urls)) {
  // Strip the base (/ or /releases/<sha>/) down to the file under outDir.
  const file = url.slice(url.indexOf("/assets/") + 1)
  const kb = gzipSync(await readFile(new URL(`../${outDir}/${file}`, import.meta.url))).length / 1024
  total += kb
  console.log(`${kb.toFixed(1).padStart(7)} KB  ${file}`)
}
console.log(`${total.toFixed(1).padStart(7)} KB  initial JS, gzipped (budget ${BUDGET_KB} KB)`)
if (total > BUDGET_KB) {
  console.error(`Initial JS is ${(total - BUDGET_KB).toFixed(1)} KB over the ${BUDGET_KB} KB budget.`)
  process.exit(1)
}
