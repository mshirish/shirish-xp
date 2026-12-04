// Requests every glossary docsUrl, following redirects, and reports the result.
// Usage: npm run check:links   (not part of CI: it depends on third-party sites)
//
// A link is flagged when the request fails, the final status isn't 2xx, or a redirect lands on
// another host (often a sign the page moved somewhere unrelated). Exits 1 when anything is flagged.
// Node 24 imports the TypeScript data file directly (type stripping).
import { glossary } from "../src/data/glossary.ts"

const TIMEOUT_MS = 20_000
const CONCURRENCY = 6
// Some docs sites refuse requests without a browser-like user agent.
const HEADERS = {
  "user-agent":
    "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36 link-check",
  accept: "text/html,application/xhtml+xml",
}

async function check({ id, docsUrl }) {
  try {
    const res = await fetch(docsUrl, { redirect: "follow", headers: HEADERS, signal: AbortSignal.timeout(TIMEOUT_MS) })
    await res.body?.cancel()
    const from = new URL(docsUrl)
    const to = new URL(res.url)
    const problems = []
    if (!res.ok) problems.push(`HTTP ${res.status}`)
    if (to.host !== from.host) problems.push(`redirected to another host: ${to.host}`)
    return { id, docsUrl, status: res.status, finalUrl: res.url, redirected: res.url !== docsUrl, problems }
  } catch (error) {
    return {
      id,
      docsUrl,
      status: 0,
      finalUrl: "",
      redirected: false,
      problems: [error.cause?.code ?? error.name ?? String(error)],
    }
  }
}

const queue = [...glossary]
const results = []
await Promise.all(
  Array.from({ length: CONCURRENCY }, async () => {
    for (let entry = queue.shift(); entry; entry = queue.shift()) results.push(await check(entry))
  }),
)
results.sort((a, b) => glossary.findIndex((g) => g.id === a.id) - glossary.findIndex((g) => g.id === b.id))

const flagged = results.filter((r) => r.problems.length)
for (const r of results) {
  const mark = r.problems.length ? "FAIL" : r.redirected ? "MOVED" : "ok"
  const extra = r.problems.length ? `  ${r.problems.join("; ")}` : r.redirected ? `  → ${r.finalUrl}` : ""
  console.log(`${mark.padEnd(5)} ${String(r.status).padEnd(3)} ${r.id.padEnd(18)} ${r.docsUrl}${extra}`)
}
console.log(
  `\n${results.length} links, ${results.filter((r) => r.redirected && !r.problems.length).length} redirected within the same site, ${flagged.length} flagged.`,
)
process.exitCode = flagged.length ? 1 : 0
