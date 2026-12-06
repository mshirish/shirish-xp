import { expect, test, type Locator } from "@playwright/test"

// Runs on the phone device projects only. The photo on the lock widget, the About Me home icon
// and the About Me contact card: decorative (alt=""), sized, with a srcset, and loaded.
async function expectPhoto(img: Locator, size: number) {
  await expect(img).toBeVisible()
  await expect(img).toHaveAttribute("alt", "")
  await expect(img).toHaveAttribute("width", String(size))
  await expect(img).toHaveAttribute("srcset", /avatar-512.*512w/)
  await expect.poll(() => img.evaluate((el: HTMLImageElement) => el.complete && el.naturalWidth)).toBeGreaterThan(0)
}

test("the lock widget, the About Me icon and its contact card show the photo", async ({ page }) => {
  await page.goto("/")
  // Wait for the phone to replace the prerendered PlainSite (which has its own photo).
  await expect(page.getByRole("button", { name: "Unlock" })).toBeVisible()
  await expectPhoto(page.locator('img[width="44"][srcset*="avatar-"]'), 44)

  await page.getByRole("button", { name: "Unlock" }).focus()
  await page.keyboard.press("Enter")
  const about = page.locator('[data-app="about"]')
  await expectPhoto(about.locator("img"), 62)
  await expect(about).toHaveAccessibleName("About Me")

  await about.click()
  await expectPhoto(page.getByRole("region", { name: "Shirish Maharjan" }).locator("img"), 64)
})
