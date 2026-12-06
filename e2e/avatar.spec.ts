import { expect, test, type Locator } from "@playwright/test"

// The profile photo: decorative (alt="", the name is beside it), sized, with a srcset, and loaded.
async function expectPhoto(img: Locator, size: number) {
  await expect(img).toBeVisible()
  await expect(img).toHaveAttribute("alt", "")
  await expect(img).toHaveAttribute("width", String(size))
  await expect(img).toHaveAttribute("height", String(size))
  await expect(img).toHaveAttribute("srcset", /avatar-512.*512w/)
  await expect.poll(() => img.evaluate((el: HTMLImageElement) => el.complete && el.naturalWidth)).toBeGreaterThan(0)
}

test.describe("desktop", () => {
  test.use({ reducedMotion: "reduce" })

  test("the login tile and the Start menu header show the photo", async ({ page }) => {
    await page.goto("/")
    const tile = page.getByRole("button", { name: /Shirish Maharjan/ })
    await expectPhoto(tile.locator("img"), 56)
    await tile.click()
    await page.getByRole("button", { name: "Start" }).click()
    await expectPhoto(page.getByRole("menu", { name: "Start menu" }).locator("header img"), 48)
  })
})

test.describe("PlainSite", () => {
  test.use({ viewport: { width: 390, height: 844 } })

  test("shows the round photo next to the name, also in the prerendered HTML", async ({ page, request }) => {
    const html = await (await request.get("/")).text()
    expect(html).toMatch(/<img[^>]+avatar-[\w-]+\.webp[^>]*>/)
    expect(html).not.toContain("data:image/webp")
    await page.goto("/?view=plain")
    const img = page.locator("header img")
    await expectPhoto(img, 128)
    expect(await img.evaluate((el) => getComputedStyle(el).borderRadius)).toBe("50%")
  })
})
