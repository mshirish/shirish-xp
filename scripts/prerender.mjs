// Build step 3 of 3 (see package.json "build"): renders PlainSite to static HTML and puts it
// inside #root in <outDir>/index.html, so crawlers and no-JS visitors get real content.
// Step 2 built the SSR entry (src/plain/prerender.tsx) into dist-ssr/.
// Usage: node scripts/prerender.mjs [outDir]   (default "dist"; the e2e build uses "dist-e2e")
import { readFile, rm, writeFile } from "node:fs/promises"

const MARKER = "<!--prerender-->"
const outDir = process.argv[2] ?? "dist"
const ssrDir = new URL("../dist-ssr/", import.meta.url)
const indexFile = new URL(`../${outDir}/index.html`, import.meta.url)

const { render } = await import(new URL("prerender.js", ssrDir).href)
const html = await readFile(indexFile, "utf8")
if (!html.includes(MARKER)) throw new Error(`${outDir}/index.html has no ${MARKER} marker inside #root`)

const body = render()
await writeFile(indexFile, html.replace(MARKER, `<div data-prerendered>${body}</div>`))
await rm(ssrDir, { recursive: true, force: true })

console.log(`prerender: PlainSite → ${outDir}/index.html (${(body.length / 1024).toFixed(1)} KB of HTML)`)
