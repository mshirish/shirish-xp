import { expect, test, type Page } from "@playwright/test"
import { E2E_SITE_URL } from "./contactApi.ts"

// Runs on the phone device projects only. The banner promoting the desktop version.
const banner = (page: Page) => page.getByTestId("promo-banner")

async function unlock(page: Page, url = "/") {
  await page.goto(url)
  await page.getByRole("button", { name: "Unlock" }).focus()
  await page.keyboard.press("Enter")
  await expect(page.getByRole("button", { name: "Unlock" })).toHaveCount(0)
}

test("appears after unlocking, opens the alert, and doesn't come back after navigating", async ({ page }) => {
  await unlock(page)
  await expect(banner(page)).toBeVisible({ timeout: 3_000 })
  await expect(banner(page)).toContainText("Shirish OS")
  await expect(banner(page)).toContainText("Open this site on a computer to try the XP-style desktop version.")
  await expect(banner(page).locator("xpath=..")).toHaveAttribute("aria-live", "polite")
  await expect(banner(page).getByRole("button", { name: "Dismiss notification" })).toBeVisible()

  await banner(page)
    .getByRole("button", { name: /Open this site/ })
    .click()
  const alert = page.getByRole("alertdialog", { name: "Desktop version" })
  await expect(alert).toContainText(`${E2E_SITE_URL}/`)
  await expect(alert.getByRole("button", { name: "Copy Link" })).toBeVisible()
  await alert.getByRole("button", { name: "OK" }).click()
  await expect(alert).toHaveCount(0)
  await expect(banner(page)).toHaveCount(0)

  // Into an app and back home: no second banner.
  await page.locator('[data-app="glossary"]').click()
  await page.getByRole("button", { name: "Home" }).click()
  await page.waitForTimeout(2_500)
  await expect(banner(page)).toHaveCount(0)

  // A reload in the same session: still none.
  await unlock(page, "/?again")
  await page.waitForTimeout(2_500)
  await expect(banner(page)).toHaveCount(0)
})

test("✕ dismisses it", async ({ page }) => {
  await unlock(page)
  await banner(page).getByRole("button", { name: "Dismiss notification" }).click()
  await expect(banner(page)).toHaveCount(0)
})

test("Copy Link copies the URL and says so", async ({ page, browserName, context }) => {
  test.skip(browserName !== "chromium", "clipboard permissions can only be granted in Chromium")
  await context.grantPermissions(["clipboard-read", "clipboard-write"])
  await unlock(page)
  await banner(page)
    .getByRole("button", { name: /Open this site/ })
    .click()
  await page.getByRole("button", { name: "Copy Link" }).click()
  await expect(page.getByRole("button", { name: "Link copied" })).toBeFocused()
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(`${E2E_SITE_URL}/`)
})

test.describe("with reduced motion", () => {
  test.use({ reducedMotion: "reduce" })

  test("it doesn't slide", async ({ page }) => {
    await unlock(page)
    await expect(banner(page)).toBeVisible({ timeout: 3_000 })
    const name = await banner(page).evaluate((el) => getComputedStyle(el).animationName)
    expect(name).not.toMatch(/banner-in/)
  })
})
