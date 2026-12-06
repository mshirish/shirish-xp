import { expect, test } from "@playwright/test"
import { phoneApps } from "../src/apps/appData.ts"
import { watchCsp } from "./csp.ts"

// Runs on the phone device projects only (playwright.config.ts → PHONE_SPECS): every app of the
// phone version, in WebKit and Chromium, under the production Content-Security-Policy.

test("the phone and its apps run without CSP violations", async ({ page }) => {
  const violations = await watchCsp(page)
  await page.goto("/")
  await page.getByRole("button", { name: "Unlock" }).focus()
  await page.keyboard.press("Enter")
  await expect(page.getByTestId("unlock-knob")).toHaveCount(0)

  for (const app of phoneApps) {
    await page.locator(`[data-app="${app.id}"]`).click()
    await expect(page).toHaveURL(new RegExp(`#/${app.id}$`))
    await page.getByRole("button", { name: "Home", exact: true }).click()
  }

  expect(await violations()).toEqual([])
})
