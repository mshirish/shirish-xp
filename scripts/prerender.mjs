// Build step 3 of 3 (see package.json "build"): renders PlainSite to static HTML and puts it
// inside #root in <outDir>/index.html, so crawlers and no-JS visitors get real content.
// Step 2 built the SSR entry (src/plain/prerender.tsx) into dist-ssr/.
// Usage: node scripts/prerender.mjs [outDir] [ssrDir]   (defaults "dist" and "dist-ssr"; the e2e
// builds use their own, so both can build at once)
//
// The CSP (style-src 'self') blocks style="…" attributes in parsed HTML, so the few the render
// has go into <outDir>/assets/prerendered-<hash>.css instead (src/plain/externalizeStyles.ts).
import { createHash } from "node:crypto"
import { readFile, rm, writeFile } from "node:fs/promises"

const MARKER = "<!--prerender-->"
const outDir = process.argv[2] ?? "dist"
const ssrDir = new URL(`../${process.argv[3] ?? "dist-ssr"}/`, import.meta.url)
const indexFile = new URL(`../${outDir}/index.html`, import.meta.url)

const { render, externalizeStyles } = await import(new URL("prerender.js", ssrDir).href)
let html = await readFile(indexFile, "utf8")
if (!html.includes(MARKER)) throw new Error(`${outDir}/index.html has no ${MARKER} marker inside #root`)

const { html: body, css } = externalizeStyles(render())
html = html.replace(MARKER, `<div data-prerendered>${body}</div>`)

if (css) {
  // Same URL prefix as the entry script, so a build with a release base (/releases/<sha>/) works.
  const assets = html.match(/<script type="module"[^>]* src="([^"]*\/)assets\//)?.[1]
  if (assets === undefined) throw new Error(`${outDir}/index.html has no entry script under assets/`)
  const name = `prerendered-${createHash("sha256").update(css).digest("hex").slice(0, 8)}.css`
  await writeFile(new URL(`../${outDir}/assets/${name}`, import.meta.url), css)
  html = html.replace("</head>", `  <link rel="stylesheet" href="${assets}assets/${name}">\n  </head>`)
}

await writeFile(indexFile, html)
await rm(ssrDir, { recursive: true, force: true })

console.log(`prerender: PlainSite → ${outDir}/index.html (${(body.length / 1024).toFixed(1)} KB of HTML)`)
