import { expect, test, type Page } from "@playwright/test"

// Runs on the release-base projects only (playwright.config.ts): the site built with
// `--base /releases/e2e-release/` and served the way CloudFront serves a release, through the
// viewer-request function's own logic (vite.config.ts → previewLikeCloudFront).

const RELEASE = "/releases/e2e-release/"

async function logIn(page: Page, path = "/") {
  await page.goto(path)
  await page.getByRole("button", { name: /Shirish Maharjan/ }).click()
  await expect(page.getByRole("button", { name: "Start" })).toBeVisible()
}

test("every script, stylesheet, font, image and video comes from the build's own release path", async ({ page }) => {
  const loaded: { path: string; type: string; status: number }[] = []
  page.on("response", (res) => {
    const type = res.request().resourceType()
    if (["script", "stylesheet", "font", "image", "media"].includes(type)) {
      loaded.push({ path: new URL(res.url()).pathname, type, status: res.status() })
    }
  })

  // A deep link skips boot: login (avatar, wallpaper, the wordmark font), then a project page
  // with its video, banner fonts and screenshots.
  await logIn(page, "/#/projects/devpilot")
  const projects = page.getByRole("dialog", { name: "My Projects" })
  await expect
    .poll(() => projects.locator("figure video").evaluate((v: HTMLVideoElement) => v.readyState))
    .toBeGreaterThanOrEqual(2)

  for (const type of ["script", "stylesheet", "font", "image", "media"]) {
    expect(
      loaded.some((r) => r.type === type),
      `no ${type} loaded`,
    ).toBe(true)
  }
  for (const r of loaded) {
    // data: URLs (inline SVG backgrounds) have no path to check.
    if (!r.path.startsWith("/")) continue
    expect(r.path, `${r.type} outside the release`).toMatch(new RegExp(`^${RELEASE}`))
    expect(r.status, r.path).toBeLessThan(400)
  }
})

test("/version.json is the current release's, through the pointer", async ({ request }) => {
  const res = await request.get("/version.json")
  expect(res.status()).toBe(200)
  const body = await res.json()
  expect(Object.keys(body).sort()).toEqual(["date", "sha"])
  expect(await (await request.get(`${RELEASE}version.json`)).json()).toEqual(body)
})

test("the prerendered PlainSite links its files from the release path", async ({ request }) => {
  const html = await (await request.get("/")).text()
  expect(html).toContain("data-prerendered")
  expect(html).toMatch(new RegExp(`<link rel="stylesheet" href="${RELEASE}assets/prerendered-[0-9a-f]{8}\\.css">`))
  expect(html).toContain(`<script src="${RELEASE}no-flash.js">`)
})

test("an open tab keeps loading its lazy chunks after the pointer moves on", async ({ page }) => {
  await logIn(page)

  // From here on the stage points at another release (the header stands in for the KeyValueStore).
  await page.setExtraHTTPHeaders({ "x-release-pointer": "a-newer-release" })
  expect(await page.evaluate(async () => (await fetch("/version.json")).status)).toBe(404)

  // Glossary's code hasn't loaded yet; it comes from this build's release path, which still exists.
  await page.getByRole("group", { name: "Desktop" }).getByRole("button", { name: "Glossary" }).dblclick()
  await expect(page.getByRole("dialog", { name: "Glossary" })).toBeVisible()
})

test("the resume PDF is served, framable by the site, at both of its paths, nothing else", async ({ request }) => {
  const file = "resume/shirish-maharjan-resume.pdf"
  for (const path of [`/${file}`, `${RELEASE}${file}`]) {
    const res = await request.get(path)
    expect(res.status(), path).toBe(200)
    expect(res.headers()["content-type"], path).toContain("application/pdf")
    expect(res.headers()["x-frame-options"], path).toBe("SAMEORIGIN")
    expect(res.headers()["content-security-policy"], path).toContain("frame-ancestors 'self'")
  }
  const page = await request.get("/")
  expect(page.headers()["x-frame-options"]).toBe("DENY")
  expect(page.headers()["content-security-policy"]).toContain("frame-ancestors 'none'")
})
