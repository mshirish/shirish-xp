import { expect, test, type Page } from "@playwright/test"
import { mockContactApi } from "./contactApi.ts"
import { watchCsp } from "./csp.ts"

// The site runs under a strict Content-Security-Policy (infra/modules/static-site/security-headers.json):
// everything from 'self', no inline scripts or styles. This tour touches every kind of resource
// the desktop loads (fonts, images, sounds, video, the resume PDF in a frame, the contact API).

const desktop = (page: Page) => page.getByRole("group", { name: "Desktop" })

test("the desktop, its apps and PlainSite run without CSP violations", async ({ page }) => {
  test.setTimeout(60_000)
  const violations = await watchCsp(page)
  await mockContactApi(page, 200, 0)

  // The prerendered PlainSite sits in index.html; its banner styles come from a stylesheet.
  await page.goto("/?view=plain")
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible()
  expect(await page.locator("[data-prerendered] [style]").count()).toBe(0)

  // A project page plays its video and sends the demo's warm-up request (connect-src).
  await page.goto("/#/projects/devpilot")
  await page.getByRole("button", { name: /Shirish Maharjan/ }).click()
  const projects = page.getByRole("dialog", { name: "My Projects" })
  await expect
    .poll(() => projects.locator("figure video").evaluate((v: HTMLVideoElement) => v.readyState))
    .toBeGreaterThanOrEqual(2)

  for (const name of ["About Me", "My Resume", "My Pictures", "Contact Me", "Glossary", "Command Prompt"]) {
    // Windows cover the icons as they open, so the keyboard way: focus, Enter.
    await desktop(page).getByRole("button", { name }).focus()
    await page.keyboard.press("Enter")
    await expect(page.getByRole("dialog", { name })).toBeVisible()
  }

  // Command Prompt, opened last, is on top: an unknown command plays the error sound
  // (logging in already loaded every sound).
  const cmd = page.getByRole("dialog", { name: "Command Prompt" })
  const input = cmd.getByRole("textbox", { name: "Command" })
  await input.fill("nope")
  await input.press("Enter")
  await expect(cmd).toContainText("is not recognized")

  expect(await violations()).toEqual([])
})
