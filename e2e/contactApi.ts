import type { Page } from "@playwright/test"

/**
 * The contact API in the e2e build (`npm run build:e2e`, vite.config.ts → mode "e2e"): the same
 * relative path production uses (CloudFront sends /api/* to the API), so the Content-Security-Policy
 * the preview server sends (connect-src 'self') applies to it as it will live. Tests answer it
 * themselves; Playwright resolves the path against baseURL.
 */
export const E2E_CONTACT_API = "/api/contact"

/** The site URL in the e2e build (VITE_SITE_URL), so the QR code and share links exist. */
export const E2E_SITE_URL = "https://shirish-xp.e2e.invalid"

/**
 * Answers the contact API with `status` after a short delay (so "Sending…" is visible) and
 * returns what it received: the number of requests and their JSON bodies.
 */
export async function mockContactApi(page: Page, status: number, delayMs = 400) {
  const calls = { count: 0, bodies: [] as unknown[] }
  await page.route(E2E_CONTACT_API, async (route) => {
    calls.count++
    calls.bodies.push(route.request().postDataJSON())
    await new Promise((resolve) => setTimeout(resolve, delayMs))
    await route.fulfill({ status, contentType: "application/json", body: "{}" })
  })
  return calls
}
