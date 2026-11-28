import { expect, test, type Page } from "@playwright/test"

const boot = (page: Page) => page.getByRole("status", { name: "Starting Shirish XP" })
const tile = (page: Page) => page.getByRole("button", { name: /Shirish Maharjan/ })
const start = (page: Page) => page.getByRole("button", { name: "Start" })
const hash = (page: Page) => new URL(page.url()).hash

test.describe("boot", () => {
  test("advances to login on its own after ~1.5s", async ({ page }) => {
    await page.goto("/")
    await expect(boot(page)).toBeVisible()
    await expect(tile(page)).toBeVisible({ timeout: 3_000 })
    await expect(boot(page)).toHaveCount(0)
  })

  test("any key skips it", async ({ page }) => {
    await page.goto("/")
    await expect(boot(page)).toBeVisible()
    await page.keyboard.press("Space")
    await expect(tile(page)).toBeVisible({ timeout: 500 })
  })

  test.describe("with reduced motion", () => {
    test.use({ reducedMotion: "reduce" })

    test("is skipped", async ({ page }) => {
      await page.goto("/")
      await expect(tile(page)).toBeVisible()
      await expect(boot(page)).toHaveCount(0)
    })
  })
})

test("login: the tile shows Welcome, then the desktop; the tile is a keyboard button", async ({ page }) => {
  await page.goto("/")
  await page.keyboard.press("Enter")
  await expect(page.getByText("To begin, click on Shirish Maharjan to log in")).toBeVisible()
  await expect(page.getByText("After you log on, the system's yours to explore.")).toBeVisible()
  await tile(page).focus()
  await page.keyboard.press("Enter")
  await expect(page.getByRole("status").filter({ hasText: "welcome" })).toBeVisible()
  await expect(start(page)).toBeVisible()
})

test.describe("deep links", () => {
  test("#/projects: login, then My Projects is open and focused", async ({ page }) => {
    await page.goto("/#/projects")
    // Boot is skipped, login is not.
    await expect(boot(page)).toHaveCount(0)
    await tile(page).click()

    const projects = page.getByRole("dialog", { name: "My Projects" })
    await expect(projects).toBeVisible()
    await expect(projects).toBeFocused()
    await expect(page.getByRole("dialog")).toHaveCount(1)
    expect(hash(page)).toBe("#/projects")
  })

  test("#/projects/<slug> keeps the slug", async ({ page }) => {
    await page.goto("/#/projects/devpilot")
    await tile(page).click()
    await expect(page.getByRole("dialog", { name: "My Projects" })).toBeVisible()
    expect(hash(page)).toBe("#/projects/devpilot")
  })

  test("an unknown route opens nothing", async ({ page }) => {
    await page.goto("/#/nope")
    await tile(page).click()
    await expect(start(page)).toBeVisible()
    await expect(page.getByRole("dialog")).toHaveCount(0)
  })

  test("the hash follows the active window and clears when the last one closes", async ({ page }) => {
    await page.goto("/#/about")
    await tile(page).click()
    const about = page.getByRole("dialog", { name: "About Me" })
    await expect(about).toBeVisible()

    // Opening another window updates the hash.
    await page.getByRole("group", { name: "Desktop" }).getByRole("button", { name: "Command Prompt" }).dblclick()
    const cmd = page.getByRole("dialog", { name: "Command Prompt" })
    await expect(cmd).toBeVisible()
    await expect.poll(() => hash(page)).toBe("#/cmd")

    // Focusing the other window updates it too.
    await about.getByRole("heading", { name: "About Me", level: 2 }).click()
    await expect.poll(() => hash(page)).toBe("#/about")

    // Closing one window hands the hash to the next; closing the last clears it.
    await about.getByRole("button", { name: "Close" }).click()
    await expect.poll(() => hash(page)).toBe("#/cmd")
    await cmd.getByRole("button", { name: "Close" }).click()
    await expect.poll(() => hash(page)).toBe("")
  })

  test("typing a route into the address bar opens it", async ({ page }) => {
    await page.goto("/")
    await page.keyboard.press("Enter")
    await tile(page).click()
    await expect(start(page)).toBeVisible()
    await page.evaluate(() => {
      window.location.hash = "#/contact"
    })
    await expect(page.getByRole("dialog", { name: "Contact Me" })).toBeVisible()
  })

  test("logging off clears the hash and logging back in opens nothing", async ({ page }) => {
    await page.goto("/#/resume")
    await tile(page).click()
    await expect(page.getByRole("dialog", { name: "My Resume" })).toBeVisible()
    await start(page).click()
    await page.getByRole("menu", { name: "Start menu" }).getByRole("menuitem", { name: "Log Off" }).click()
    await expect(tile(page)).toBeVisible()
    expect(hash(page)).toBe("")
    await tile(page).click()
    await expect(start(page)).toBeVisible()
    await expect(page.getByRole("dialog")).toHaveCount(0)
  })
})
