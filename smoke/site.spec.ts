import { expect, test } from "@playwright/test"
import { watchCsp } from "../e2e/csp.ts"

// Smoke tests for a deployed stage (playwright.smoke.config.ts). Quick, read-only, no contact
// message: they prove the pointer serves the right release and the site starts.

test.beforeAll(() => {
  if (!process.env.BASE_URL)
    throw new Error("Set BASE_URL to the site to check, e.g. BASE_URL=https://shirishmaharjan.dev")
})

test("serves the expected release", async ({ request }) => {
  const res = await request.get("/version.json")
  expect(res.status()).toBe(200)
  const { sha } = (await res.json()) as { sha: string }
  if (process.env.EXPECTED_SHA) expect(sha).toBe(process.env.EXPECTED_SHA)
})

test("sends the security headers", async ({ request }) => {
  const headers = (await request.get("/")).headers()
  expect(headers["strict-transport-security"]).toContain("max-age=31536000")
  expect(headers["content-security-policy"]).toContain("default-src 'self'")
  expect(headers["x-content-type-options"]).toBe("nosniff")
  expect(headers["x-frame-options"]).toBe("DENY")
  expect(headers["referrer-policy"]).toBe("strict-origin-when-cross-origin")
  expect(headers["permissions-policy"]).toContain("camera=()")
})

// Prod only: release.yml and rollback.yml set WWW_URL for the prod smoke test.
test("www redirects to the site with a 301, keeping the path and query", async ({ request }) => {
  test.skip(!process.env.WWW_URL, "WWW_URL isn't set (staging, or no custom domain)")
  const res = await request.get(`${process.env.WWW_URL}/version.json?view=phone`, { maxRedirects: 0 })
  expect(res.status()).toBe(301)
  expect(res.headers()["location"]).toBe(`${(process.env.BASE_URL ?? "").replace(/\/+$/, "")}/version.json?view=phone`)
})

test("a missing file is a real 404", async ({ request }) => {
  expect((await request.get("/no-such-file.txt")).status()).toBe(404)
})

test("logs in and opens My Projects, with no CSP violations", async ({ page }) => {
  const violations = await watchCsp(page)
  await page.goto("/#/projects")
  await page.getByRole("button", { name: /Shirish Maharjan/ }).click()
  await expect(page.getByRole("dialog", { name: "My Projects" })).toBeVisible()
  await expect(page.getByRole("link", { name: /DevPilot/ })).toBeVisible()
  expect(await violations()).toEqual([])
})
