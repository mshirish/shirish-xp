// @ts-check
// The www → apex redirect of the viewer-request function, as a pure function so Vitest can test
// it. build.mjs copies it (minus `export`) into viewer-request.js. Write it for the
// cloudfront-js-2.0 runtime: no imports, no for…of (publishing accepts it, but every request then
// fails with a 503; viewer-request.test.ts checks the generated code), nothing newer than ES2020.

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
  // Indexed loops: cloudfront-js-2.0 rejects for…of ("Token "of" not supported").
  const keys = Object.keys(qs)
  for (let i = 0; i < keys.length; i++) {
    const key = keys[i]
    const entry = qs[key]
    const values = entry.multiValue && entry.multiValue.length ? entry.multiValue : [entry]
    for (let j = 0; j < values.length; j++) parts.push(values[j].value === "" ? key : key + "=" + values[j].value)
  }
  return "https://" + name.slice(4) + uri + (parts.length ? "?" + parts.join("&") : "")
}
