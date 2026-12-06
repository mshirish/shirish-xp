// @ts-check
// What a build is, from its VITE_ env (vite.config.ts). A release build (release.yml) sets
// VITE_BUILD_SHA; that makes its base /releases/<sha>/ and requires the rest of the release env.

/**
 * @typedef {{ VITE_BUILD_SHA?: string, VITE_BUILD_DATE?: string, VITE_CONTACT_API_URL?: string }} BuildEnv
 * @typedef {{ base: string, sha?: string, date?: string }} BuildInfo
 */

/**
 * @param {BuildEnv} env
 * @returns {BuildInfo}
 */
export function buildInfo(env) {
  const sha = env.VITE_BUILD_SHA || undefined
  if (!sha) return { base: "/" }
  const problems = []
  if (!/^[0-9a-f]{40}$/.test(sha)) problems.push(`VITE_BUILD_SHA must be a full git sha, got "${sha}"`)
  const date = env.VITE_BUILD_DATE || undefined
  if (!date || !/^\d{4}-\d{2}-\d{2}$/.test(date))
    problems.push(`VITE_BUILD_DATE must be YYYY-MM-DD, got "${date ?? ""}"`)
  // A release without the contact API would ship a form that can't send (it would show the
  // "isn't available" notice). Fail the build instead.
  if (!env.VITE_CONTACT_API_URL) problems.push("VITE_CONTACT_API_URL is empty: a release must have the contact API")
  if (problems.length) throw new Error(`Release build:\n- ${problems.join("\n- ")}`)
  return { base: `/releases/${sha}/`, sha, date }
}
