import { expect, test } from "@playwright/test"

// Which version a desktop browser gets (docs/phone.md → "Which version"). Phone devices: phone.spec.ts.

test("a desktop browser downloads the desktop shell and not the phone's", async ({ page }) => {
  const scripts: string[] = []
  page.on("request", (req) => {
    if (req.resourceType() === "script") scripts.push(new URL(req.url()).pathname)
  })
  await page.goto("/")
  await expect(page.getByRole("status", { name: "Starting Shirish XP" })).toBeVisible()
  expect(scripts.some((s) => /\/App-[\w-]+\.js$/.test(s))).toBe(true)
  expect(scripts.some((s) => /\/PhoneRoot-[\w-]+\.js$/.test(s))).toBe(false)
})

test("?view=phone shows the phone on a desktop browser, centred", async ({ page }) => {
  await page.goto("/?view=phone")
  await expect(page.getByTestId("unlock-knob")).toBeVisible()
  const box = (await page.getByTestId("phone").boundingBox())!
  expect(box.width).toBe(430)
  expect(Math.abs(box.x - (1440 - 430) / 2)).toBeLessThanOrEqual(1)
})
