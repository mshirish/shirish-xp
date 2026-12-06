import { expect, test, type Page } from "@playwright/test"
import { phoneApps } from "../src/apps/appData.ts"
import { homeGaps } from "./homeLayout.ts"

// Runs on the phone device projects only (playwright.config.ts → PHONE_SPECS).

const knob = (page: Page) => page.getByTestId("unlock-knob")
const unlockButton = (page: Page) => page.getByRole("button", { name: "Unlock" })
const navTitle = (page: Page, name: string) => page.getByRole("heading", { level: 1, name, exact: true })
const appIcon = (page: Page, id: string) => page.locator(`[data-app="${id}"]`)

/** Drags the knob `fraction` of the way along the track and lets go. */
async function slide(page: Page, fraction: number) {
  const k = (await knob(page).boundingBox())!
  const track = (await knob(page).locator("..").boundingBox())!
  const startX = k.x + k.width / 2
  const y = k.y + k.height / 2
  const endX = startX + (track.width - k.width) * fraction
  await page.mouse.move(startX, y)
  await page.mouse.down()
  await page.mouse.move(endX, y, { steps: 12 })
  await page.mouse.up()
}

/** The keyboard and screen-reader way in. */
async function unlockWithKeyboard(page: Page, key: "Enter" | "Space" = "Enter") {
  await unlockButton(page).focus()
  await page.keyboard.press(key)
  await expect(knob(page)).toHaveCount(0)
}

test.describe("lock screen", () => {
  test("shows the clock, the widget and a way to the simple view", async ({ page }) => {
    await page.goto("/")
    await expect(page.locator("time")).toHaveText(/^\d{1,2}:\d{2}$/)
    await expect(page.getByText("Shirish Maharjan")).toBeVisible()
    await expect(page.getByText("Cloud & Backend Engineer")).toBeVisible()
    await expect(page.getByRole("link", { name: "Simple view" })).toHaveAttribute("href", "?view=plain")
  })

  test("unlocks by dragging the knob to the end", async ({ page }) => {
    await page.goto("/")
    await slide(page, 1)
    await expect(knob(page)).toHaveCount(0)
    await expect(appIcon(page, "projects")).toBeVisible()
  })

  test("springs back when let go early", async ({ page }) => {
    await page.goto("/")
    await slide(page, 0.5)
    await expect(knob(page)).toBeVisible()
    await expect(knob(page)).toHaveAttribute("style", /translateX\(0px\)/)
  })

  test("unlocks from the keyboard with Enter or Space", async ({ page }) => {
    await page.goto("/")
    await unlockWithKeyboard(page, "Enter")
    await expect(page.getByRole("heading", { level: 1, name: "Home screen" })).toBeFocused()

    await page.goto("/?_=again")
    await unlockWithKeyboard(page, "Space")
  })
})

test.describe("home screen", () => {
  test("opens every app on its own titled screen, and Home goes back", async ({ page }) => {
    await page.goto("/")
    await unlockWithKeyboard(page)

    // Each app's first screen is titled with its label, except Mail, which opens on "New Message".
    const rootTitle: Partial<Record<string, string>> = { contact: "New Message" }
    for (const app of phoneApps) {
      const title = rootTitle[app.id] ?? app.label
      await appIcon(page, app.id).click()
      await expect(navTitle(page, title)).toBeFocused()
      await expect(page).toHaveURL(new RegExp(`#/${app.id}$`))

      await page.getByRole("button", { name: "Home", exact: true }).click()
      await expect(navTitle(page, title)).toHaveCount(0)
      await expect(appIcon(page, app.id)).toBeFocused()
      expect(new URL(page.url()).hash).toBe("")
    }
  })

  test("GitHub and LinkedIn open their profiles in a new tab", async ({ page }) => {
    await page.goto("/")
    await unlockWithKeyboard(page)
    const github = page.getByRole("link", { name: /^GitHub/ })
    const linkedin = page.getByRole("link", { name: /^LinkedIn/ })
    await expect(github).toHaveAttribute("href", /^https:\/\/github\.com\//)
    await expect(linkedin).toHaveAttribute("href", /^https:\/\/www\.linkedin\.com\//)
    await expect(github).toHaveAttribute("target", "_blank")
    await expect(linkedin).toHaveAccessibleName(/opens in a new tab/)
  })

  test("the column is at most 430px wide and centred", async ({ page }) => {
    await page.goto("/")
    const box = (await page.getByTestId("phone").boundingBox())!
    const width = page.viewportSize()!.width
    expect(box.width).toBe(Math.min(width, 430))
    expect(Math.abs(box.x - (width - box.width) / 2)).toBeLessThanOrEqual(1)
  })

  for (const scrollbar of [false, true]) {
    test(`the dock and the grid are centred in the column${scrollbar ? ", with a scrollbar" : ""}`, async ({
      page,
    }) => {
      await page.goto("/")
      // A classic scrollbar narrows the page: centring must follow the column, not the window.
      // Through the CSSOM: the CSP (style-src 'self') blocks an injected <style> tag.
      if (scrollbar) {
        await page.evaluate(() => {
          for (const el of [document.documentElement, document.body])
            el.style.setProperty("overflow-y", "scroll", "important")
        })
      }
      await unlockWithKeyboard(page)
      await page.waitForTimeout(400)
      const gaps = await homeGaps(page)
      expect(Math.abs(gaps.dock.left - gaps.dock.right), `dock ${JSON.stringify(gaps.dock)}`).toBeLessThanOrEqual(2)
      expect(Math.abs(gaps.grid.left - gaps.grid.right), `grid ${JSON.stringify(gaps.grid)}`).toBeLessThanOrEqual(2)
      expect(Math.abs(gaps.shelf.left - gaps.shelf.right), `shelf ${JSON.stringify(gaps.shelf)}`).toBeLessThanOrEqual(1)
    })
  }
})

test.describe("deep links", () => {
  test("show the lock screen first, then open that screen", async ({ page }) => {
    await page.goto("/#/projects/devpilot")
    await expect(knob(page)).toBeVisible()
    await unlockWithKeyboard(page)

    await expect(navTitle(page, "DevPilot")).toBeFocused()
    await expect(page).toHaveURL(/#\/projects\/devpilot$/)

    // The back button, in the nav bar (the inert home screen behind has a Projects icon too).
    await page.locator("header").getByRole("button", { name: "Projects" }).click()
    await expect(navTitle(page, "Projects")).toBeFocused()
    await expect(page).toHaveURL(/#\/projects$/)

    await page.getByRole("button", { name: "Home", exact: true }).click()
    await expect(appIcon(page, "projects")).toBeFocused()
  })

  test("a desktop-only app lands on the home screen", async ({ page }) => {
    await page.goto("/#/cmd")
    await unlockWithKeyboard(page)
    await expect(appIcon(page, "projects")).toBeVisible()
    expect(new URL(page.url()).hash).toBe("")
  })

  test("a hash typed in while unlocked opens that screen", async ({ page }) => {
    await page.goto("/")
    await unlockWithKeyboard(page)
    await page.evaluate(() => (window.location.hash = "#/glossary/terraform"))
    await expect(navTitle(page, "Terraform")).toBeVisible()
  })
})

test.describe("versions", () => {
  test("a phone downloads the phone shell and not the desktop's", async ({ page }) => {
    const scripts: string[] = []
    page.on("request", (req) => {
      if (req.resourceType() === "script") scripts.push(new URL(req.url()).pathname)
    })
    await page.goto("/")
    await expect(knob(page)).toBeVisible()
    expect(scripts.some((s) => /\/PhoneRoot-[\w-]+\.js$/.test(s))).toBe(true)
    expect(scripts.some((s) => /\/App-[\w-]+\.js$/.test(s))).toBe(false)
  })

  test("?view=desktop and ?view=plain override the phone", async ({ page }) => {
    await page.goto("/?view=plain")
    await expect(page.getByText("Shirish XP is best on a desktop browser.")).toBeVisible()
    await expect(knob(page)).toHaveCount(0)

    await page.goto("/?view=desktop")
    await expect(page.getByRole("button", { name: /Shirish Maharjan/ }).or(page.getByRole("status"))).toBeVisible()
    await expect(knob(page)).toHaveCount(0)
  })
})

test.describe("reduced motion", () => {
  test.use({ reducedMotion: "reduce" })

  test("unlock, open and Home cut instantly", async ({ page }) => {
    await page.goto("/")
    await unlockWithKeyboard(page)
    await appIcon(page, "about").click()
    await expect(navTitle(page, "About Me")).toBeFocused()
    await page.getByRole("button", { name: "Home", exact: true }).click()
    await expect(navTitle(page, "About Me")).toHaveCount(0)
    await expect(appIcon(page, "about")).toBeFocused()
  })
})
