// @ts-check
// The release-pointer logic of the viewer-request function, as a pure function so Vitest can test
// it. build.mjs copies it (minus `export`) into viewer-request.js, which CloudFront runs. Write it
// for the cloudfront-js-2.0 runtime: no imports, nothing newer than ES2020.

/** A release id as the pipeline writes it: a git sha, or "placeholder". */
const RELEASE_ID = /^[0-9A-Za-z-]{1,64}$/

/**
 * Where a viewer's path lives in the bucket for `release`, or null when `release` isn't a valid id
 * (missing key, bad value), so the function answers 503 instead of guessing.
 *
 * - "/" → "/releases/<release>/index.html", and any path ending in "/" gets index.html.
 * - Paths already under /releases/ pass through. Each build's own files are addressed there when
 *   it's built with that base, so a tab opened before a release keeps loading its lazy chunks
 *   after the pointer moves on.
 *
 * @param {string} uri The viewer's path; CloudFront always starts it with "/".
 * @param {string} release The release id the KeyValueStore holds for this stage.
 * @returns {string | null}
 */
export function releaseUri(uri, release) {
  if (!RELEASE_ID.test(release)) return null
  if (uri.startsWith("/releases/")) return uri
  return "/releases/" + release + (uri.endsWith("/") ? uri + "index.html" : uri)
}
