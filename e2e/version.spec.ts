import { expect, test, type Page } from "@playwright/test"
import { homeGaps } from "./homeLayout.ts"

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

test("?view=phone shows the phone on a desktop browser, centred, with its dock and grid centred", async ({ page }) => {
  await page.goto("/?view=phone")
  await expect(page.getByTestId("unlock-knob")).toBeVisible()
  const box = (await page.getByTestId("phone").boundingBox())!
  expect(box.width).toBe(430)
  expect(Math.abs(box.x - (1440 - 430) / 2)).toBeLessThanOrEqual(1)

  await page.getByRole("button", { name: "Unlock" }).focus()
  await page.keyboard.press("Enter")
  await page.waitForTimeout(400)
  const gaps = await homeGaps(page)
  expect(Math.abs(gaps.dock.left - gaps.dock.right), `dock ${JSON.stringify(gaps.dock)}`).toBeLessThanOrEqual(2)
  expect(Math.abs(gaps.grid.left - gaps.grid.right), `grid ${JSON.stringify(gaps.grid)}`).toBeLessThanOrEqual(2)
  expect(Math.abs(gaps.shelf.left - gaps.shelf.right)).toBeLessThanOrEqual(1)
})

test.describe("live switching (Chrome DevTools device mode)", () => {
  /** What DevTools' device mode does: a phone-sized screen and viewport, plus touch (a coarse pointer). */
  async function devicemode(page: Page, on: boolean) {
    const cdp = await page.context().newCDPSession(page)
    if (on) {
      await cdp.send("Emulation.setDeviceMetricsOverride", {
        width: 393,
        height: 852,
        deviceScaleFactor: 3,
        mobile: true,
        screenWidth: 393,
        screenHeight: 852,
      })
      await cdp.send("Emulation.setTouchEmulationEnabled", { enabled: true, maxTouchPoints: 5 })
    } else {
      // Back to the desktop project's own metrics. (Clearing the override would drop Playwright's
      // 1440×900 viewport, which is itself an override, to headless Chrome's 800px default:
      // correctly PlainSite, but not the desktop this test means.)
      await cdp.send("Emulation.setTouchEmulationEnabled", { enabled: false })
      await cdp.send("Emulation.setDeviceMetricsOverride", {
        width: 1440,
        height: 900,
        deviceScaleFactor: 1,
        mobile: false,
        screenWidth: 1920,
        screenHeight: 1080,
      })
    }
  }

  const loginTile = (page: Page) => page.getByRole("button", { name: /Shirish Maharjan/ })
  const knob = (page: Page) => page.getByTestId("unlock-knob")
  /** Set on the page once; still there means the page never reloaded. */
  const markPage = (page: Page) => page.evaluate(() => ((window as { notReloaded?: boolean }).notReloaded = true))
  const notReloaded = (page: Page) => page.evaluate(() => (window as { notReloaded?: boolean }).notReloaded === true)

  test("desktop → phone → desktop without a reload, carrying the route across", async ({ page }) => {
    // A deep link on the desktop: login (no boot).
    await page.goto("/#/projects/devpilot")
    await expect(loginTile(page)).toBeVisible()
    await markPage(page)

    // Into device mode: the phone's lock screen, then the same route after unlocking.
    await devicemode(page, true)
    await expect(knob(page)).toBeVisible()
    expect(await notReloaded(page)).toBe(true)
    await page.getByRole("button", { name: "Unlock" }).focus()
    await page.keyboard.press("Enter")
    await expect(page.getByRole("heading", { level: 1, name: "DevPilot", exact: true })).toBeFocused()

    // And back: the desktop's login, then the same route in My Projects.
    await devicemode(page, false)
    await expect(loginTile(page)).toBeVisible()
    await expect(knob(page)).toHaveCount(0)
    expect(await notReloaded(page)).toBe(true)
    await loginTile(page).click()
    await expect(
      page.getByRole("dialog", { name: "My Projects" }).getByRole("heading", { name: "DevPilot" }),
    ).toBeVisible()
  })

  test("?view=desktop forces the desktop: device mode doesn't switch it", async ({ page }) => {
    await page.goto("/?view=desktop")
    await page.mouse.click(10, 10) // skip boot
    await expect(loginTile(page)).toBeVisible()
    await devicemode(page, true)
    await page.waitForTimeout(800) // well past the 250ms debounce
    await expect(knob(page)).toHaveCount(0)
    await expect(loginTile(page)).toBeVisible()
  })
})
