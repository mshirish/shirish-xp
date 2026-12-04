import { expect, test, type Locator, type Page } from "@playwright/test"

// Keyboard only: after page load, every step is a key press (CLAUDE.md → Accessibility).

const APPS = ["About Me", "My Projects", "My Resume", "My Pictures", "Contact Me", "Command Prompt", "Glossary"]

const isFocused = (target: Locator) => target.evaluate((el) => el === document.activeElement).catch(() => false)

/** Presses `key` until `target` has focus; fails after `max` presses. */
async function pressUntilFocused(page: Page, key: string, target: Locator, max = 40) {
  for (let i = 0; i < max; i++) {
    if (await isFocused(target)) return
    await page.keyboard.press(key)
  }
  await expect(target, `focused after ${max} × ${key}`).toBeFocused({ timeout: 100 })
}

/** Focus is somewhere inside the dialog with this name. */
const expectFocusIn = (page: Page, name: string) =>
  expect
    .poll(() => page.getByRole("dialog", { name }).evaluate((el) => el.contains(document.activeElement)), {
      message: `focus inside ${name}`,
    })
    .toBe(true)

const desktopIcon = (page: Page, name: string) =>
  page.getByRole("group", { name: "Desktop" }).getByRole("button", { name })
const taskButton = (page: Page, name: string) =>
  page.getByRole("group", { name: "Open windows" }).getByRole("button", { name })

async function logInWithKeyboard(page: Page) {
  await page.goto("/")
  await page.keyboard.press("Enter") // skips boot
  await pressUntilFocused(page, "Tab", page.getByRole("button", { name: /Shirish Maharjan/ }))
  await page.keyboard.press("Enter")
  await expect(page.getByRole("button", { name: "Start" })).toBeVisible()
}

test("open every app from the desktop icons", async ({ page }) => {
  await logInWithKeyboard(page)
  await pressUntilFocused(page, "Tab", desktopIcon(page, APPS[0]!))

  for (const [i, name] of APPS.entries()) {
    if (i > 0) {
      // Back from the open window to the icon column (it comes first in tab order), then up it.
      await pressUntilFocused(page, "Shift+Tab", desktopIcon(page, APPS.at(-1)!), 160)
      await pressUntilFocused(page, "ArrowUp", desktopIcon(page, name), APPS.length)
    }
    await page.keyboard.press("Enter")
    await expect(page.getByRole("dialog", { name })).toBeVisible()
    await expectFocusIn(page, name)
  }
  await expect(page.getByRole("dialog")).toHaveCount(APPS.length)
})

test("open every app from the Start menu, switch windows from the taskbar, close them", async ({ page }) => {
  await logInWithKeyboard(page)
  const startMenu = page.getByRole("menu", { name: "Start menu" })

  for (const name of APPS) {
    await pressUntilFocused(page, "Tab", page.getByRole("button", { name: "Start" }), 80)
    await page.keyboard.press("Enter")
    await expect(startMenu).toBeVisible()
    await pressUntilFocused(
      page,
      "ArrowDown",
      startMenu.getByRole("menuitem", { name: new RegExp(`^${name}`) }).first(),
      20,
    )
    await page.keyboard.press("Enter")
    await expect(startMenu).toHaveCount(0)
    await expectFocusIn(page, name)
  }

  // Move between windows: Tab to an inactive window's taskbar button and press Enter.
  await pressUntilFocused(page, "Tab", taskButton(page, "About Me"), 120)
  await page.keyboard.press("Enter")
  await expectFocusIn(page, "About Me")
  await expect(taskButton(page, "About Me")).toHaveAttribute("aria-pressed", "true")

  // Close each window with its own Close button; focus moves into the next window every time.
  for (let open = APPS.length; open > 0; open--) {
    const active = await page.getByRole("group", { name: "Open windows" }).locator("[aria-pressed=true]").innerText()
    await expectFocusIn(page, active)
    const close = page.getByRole("dialog", { name: active }).getByRole("button", { name: "Close" })
    await pressUntilFocused(page, "Tab", close, 120)
    await page.keyboard.press("Enter")
    await expect(page.getByRole("dialog")).toHaveCount(open - 1)
  }
})
