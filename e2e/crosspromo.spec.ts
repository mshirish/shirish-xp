import { expect, test, type Page } from "@playwright/test"
import { E2E_SITE_URL } from "./contactApi.ts"

// The welcome balloon's line promoting the phone version: once per browser session, never with ?view=.
test.use({ reducedMotion: "reduce" })

const balloon = (page: Page) => page.getByRole("status").filter({ hasText: "Welcome to Shirish XP" })
const promoLine = "On your phone? This site turns into a completely different OS."

async function logIn(page: Page, url = "/") {
  await page.goto(url)
  await page.getByRole("button", { name: /Shirish Maharjan/ }).click()
  await expect(balloon(page)).toBeVisible({ timeout: 5_000 })
}

test("the balloon promotes the phone version; Preview here opens ?view=phone in a new tab", async ({ page }) => {
  await logIn(page)
  await expect(balloon(page)).toContainText(promoLine)
  await expect(balloon(page)).toHaveAttribute("aria-live", "polite")

  const preview = balloon(page).getByRole("link", { name: /Preview here/ })
  await expect(preview).toHaveAttribute("target", "_blank")
  const [tab] = await Promise.all([page.waitForEvent("popup"), preview.click()])
  await tab.waitForLoadState()
  expect(new URL(tab.url()).searchParams.get("view")).toBe("phone")
  // The phone opened by the preview is an override: it doesn't promote the desktop back.
  await tab.getByRole("button", { name: "Unlock" }).focus()
  await tab.keyboard.press("Enter")
  await tab.waitForTimeout(2_000)
  await expect(tab.getByTestId("promo-banner")).toHaveCount(0)
})

test("Scan QR code opens an XP dialog with the code and the site URL; OK closes it", async ({ page }) => {
  await logIn(page)
  await balloon(page).getByRole("button", { name: "Scan QR code" }).click()
  const dialog = page.getByRole("dialog", { name: "Try it on your phone" })
  await expect(dialog).toBeVisible()
  await expect(dialog.getByRole("img", { name: `QR code for ${E2E_SITE_URL}/` })).toBeVisible()
  await expect(dialog).toContainText(`${E2E_SITE_URL}/`)
  await expect(dialog.getByRole("button", { name: "OK" })).toBeFocused()
  await page.keyboard.press("Enter")
  await expect(dialog).toHaveCount(0)
})

test("shows once per browser session, and not with a ?view= override", async ({ page }) => {
  await logIn(page)
  await expect(balloon(page)).toContainText(promoLine)
  await logIn(page, "/?again")
  await expect(balloon(page)).not.toContainText(promoLine)

  await page.evaluate(() => sessionStorage.clear())
  await logIn(page, "/?view=desktop")
  await expect(balloon(page)).not.toContainText(promoLine)
})
