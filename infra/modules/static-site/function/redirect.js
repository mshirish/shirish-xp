// @ts-check
// The www → apex redirect of the viewer-request function, as a pure function so Vitest can test
// it. build.mjs copies it (minus `export`) into viewer-request.js. Write it for the
// cloudfront-js-2.0 runtime: no imports, nothing newer than ES2020.

/**
 * @typedef {{ value: string, multiValue?: { value: string }[] }} QueryValue
 * @typedef {Record<string, QueryValue>} QueryString CloudFront's request.querystring.
 */

/**
 * Where a request to a www. name should go: the same path and query on the name without "www.",
 * over https. null for every other host, which is served as usual.
 *
 * The query is rebuilt from CloudFront's parsed form, keeping repeated keys (multiValue) and the
 * values as the viewer sent them (CloudFront doesn't decode them).
 *
 * @param {string | undefined} host The Host header.
 * @param {string} uri The viewer's path; CloudFront always starts it with "/".
 * @param {QueryString} [querystring]
 * @returns {string | null}
 */
export function apexRedirect(host, uri, querystring) {
  const name = (host || "").toLowerCase()
  if (name.indexOf("www.") !== 0 || name.length <= 4) return null
  const parts = []
  const qs = querystring || {}
  for (const key of Object.keys(qs)) {
    const entry = qs[key]
    const values = entry.multiValue && entry.multiValue.length ? entry.multiValue : [entry]
    for (const v of values) parts.push(v.value === "" ? key : key + "=" + v.value)
  }
  return "https://" + name.slice(4) + uri + (parts.length ? "?" + parts.join("&") : "")
}
