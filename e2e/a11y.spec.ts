import { expect, test, type Page } from "@playwright/test"
import { audit } from "./audit.ts"

// Accessibility checks on login, the desktop with every app open, and PlainSite.

const expectClean = async (page: Page) => expect(await page.evaluate(audit)).toEqual([])

const APPS = ["About Me", "My Projects", "My Resume", "My Pictures", "Contact Me", "Command Prompt", "Glossary"]

test("login screen", async ({ page }) => {
  await page.goto("/")
  await page.mouse.click(10, 10)
  await expect(page.getByRole("button", { name: /Shirish Maharjan/ })).toBeVisible()
  await expectClean(page)
})

test("desktop with the Start menu, then with every app open", async ({ page }) => {
  await page.goto("/")
  await page.mouse.click(10, 10)
  await page.getByRole("button", { name: /Shirish Maharjan/ }).click()

  await page.getByRole("button", { name: "Start" }).click()
  await page.getByRole("menuitem", { name: "All Programs" }).focus()
  await page.keyboard.press("ArrowRight")
  await expect(page.getByRole("menu", { name: "All Programs" })).toBeVisible()
  await expectClean(page)
  await page.keyboard.press("Escape")
  await page.keyboard.press("Escape")

  for (const name of APPS) {
    await page.getByRole("group", { name: "Desktop" }).getByRole("button", { name }).dblclick()
    await expect(page.getByRole("dialog", { name })).toBeVisible()
  }
  await page.waitForLoadState("networkidle")
  await expectClean(page)
})

test("My Pictures with its context menu, then the Image Viewer", async ({ page }) => {
  await page.goto("/#/pictures")
  await page.getByRole("button", { name: /Shirish Maharjan/ }).click()
  const thumbs = page.getByRole("list", { name: "Pictures" }).getByRole("button")
  await thumbs.nth(1).click({ button: "right" })
  await expect(page.getByRole("menu", { name: "Picture" })).toBeVisible()
  await expectClean(page)

  await page.keyboard.press("Escape")
  await page.keyboard.press("Enter")
  await expect(page.getByRole("dialog", { name: /Image Viewer$/ })).toBeVisible()
  await expectClean(page)
})

test("a project page", async ({ page }) => {
  await page.goto("/#/projects/levant-table")
  await page.getByRole("button", { name: /Shirish Maharjan/ }).click()
  await expect(
    page.getByRole("dialog", { name: "My Projects" }).getByRole("heading", { name: "Levant Table" }),
  ).toBeVisible()
  await expectClean(page)
})

test.describe("PlainSite", () => {
  test.use({ viewport: { width: 390, height: 844 } })

  test("small screen", async ({ page }) => {
    await page.goto("/")
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible()
    await expectClean(page)
  })
})
