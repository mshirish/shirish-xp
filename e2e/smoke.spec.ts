import { expect, test, type Page } from "@playwright/test"

const tile = (page: Page) => page.getByRole("button", { name: /Shirish Maharjan/ })

/** Skips boot and logs in; resolves once the taskbar is up. */
async function logIn(page: Page) {
  await page.goto("/")
  await page.mouse.click(10, 10)
  await tile(page).click()
  await expect(page.getByRole("button", { name: "Start" })).toBeVisible()
}

const startMenu = (page: Page) => page.getByRole("menu", { name: "Start menu" })

test("clicks through boot → login → desktop → shutdown → boot", async ({ page }) => {
  await page.goto("/")

  // Boot: a click skips it.
  await expect(page.getByRole("status", { name: "Starting Shirish XP" })).toBeVisible()
  await page.mouse.click(10, 10)

  // Login
  await expect(tile(page)).toBeVisible()
  await expect(page.getByText("To begin, click on Shirish Maharjan to log in")).toBeVisible()
  await tile(page).click()
  await expect(page.getByText("welcome")).toBeVisible()

  // Desktop: taskbar with Start and a h:mm AM/PM clock.
  await expect(page.getByRole("button", { name: "Start" })).toBeVisible()
  await expect(page.locator("footer time")).toHaveText(/^\d{1,2}:\d{2} (AM|PM)$/)

  // Log off from the Start menu and back in.
  await page.getByRole("button", { name: "Start" }).click()
  await startMenu(page).getByRole("menuitem", { name: "Log Off" }).click()
  await expect(tile(page)).toBeVisible()
  await tile(page).click()

  // Shut down and restart.
  await page.getByRole("button", { name: "Start" }).click()
  await startMenu(page).getByRole("menuitem", { name: "Shut Down" }).click()
  await expect(page.getByText("It is now safe to close this tab.")).toBeVisible()
  await page.getByRole("button", { name: "Restart" }).click()
  await expect(page.getByRole("status", { name: "Starting Shirish XP" })).toBeVisible()
})

test("desktop icons: click selects, double-click opens, Enter opens", async ({ page }) => {
  await logIn(page)
  const desktop = page.getByRole("group", { name: "Desktop" })
  const names = ["About Me", "My Projects", "My Resume", "My Pictures", "Contact Me", "Command Prompt", "Glossary"]
  await expect(desktop.getByRole("button")).toHaveCount(names.length)
  for (const [i, name] of names.entries()) {
    await expect(desktop.getByRole("button").nth(i)).toHaveAccessibleName(name)
  }

  const about = desktop.getByRole("button", { name: "About Me" })
  await about.click()
  await expect(about).toHaveAttribute("data-selected", "true")
  await expect(page.getByRole("dialog")).toHaveCount(0)

  // Clicking empty desktop clears the selection.
  await page.mouse.click(700, 400)
  await expect(about).not.toHaveAttribute("data-selected")

  await about.dblclick()
  await expect(page.getByRole("dialog", { name: "About Me" })).toBeVisible()

  await desktop.getByRole("button", { name: "Command Prompt" }).focus()
  await page.keyboard.press("Enter")
  await expect(page.getByRole("dialog", { name: "Command Prompt" })).toBeVisible()
})

test("Start menu: keyboard, All Programs flyout, Esc and outside click", async ({ page }) => {
  await logIn(page)
  const start = page.getByRole("button", { name: "Start" })

  await start.click()
  await expect(startMenu(page)).toBeVisible()
  await expect(startMenu(page).getByRole("menuitem", { name: /My Projects/ })).toBeFocused()

  // Esc closes and returns focus to Start.
  await page.keyboard.press("Escape")
  await expect(startMenu(page)).toHaveCount(0)
  await expect(start).toBeFocused()

  // Keyboard into the flyout and launch Contact Me from it.
  await page.keyboard.press("Enter")
  await startMenu(page).getByRole("menuitem", { name: "All Programs" }).focus()
  await page.keyboard.press("ArrowRight")
  const flyout = page.getByRole("menu", { name: "All Programs" })
  // New-tab links carry "(opens in a new tab)" for screen readers; Email opens in place.
  await expect(flyout.getByRole("menuitem")).toHaveText([
    "About Me",
    "My Projects",
    "My Resume",
    "My Pictures",
    "Contact Me",
    "Command Prompt",
    "Glossary",
    "GitHub (opens in a new tab)",
    "LinkedIn (opens in a new tab)",
    "Email",
  ])
  await expect(flyout.getByRole("menuitem").first()).toBeFocused()
  for (let i = 0; i < 4; i++) await page.keyboard.press("ArrowDown")
  await page.keyboard.press("Enter")
  await expect(page.getByRole("dialog", { name: "Contact Me" })).toBeVisible()
  await expect(startMenu(page)).toHaveCount(0)

  // An outside click closes it.
  await start.click()
  await expect(startMenu(page)).toBeVisible()
  await page.mouse.click(900, 200)
  await expect(startMenu(page)).toHaveCount(0)
})

test("welcome balloon appears once and its link opens About Me", async ({ page }) => {
  await logIn(page)
  const balloon = page.getByRole("status").filter({ hasText: "Welcome to Shirish XP" })
  await expect(balloon).toBeVisible({ timeout: 5_000 })
  await balloon.getByRole("button", { name: "About Me" }).click()
  await expect(page.getByRole("dialog", { name: "About Me" })).toBeVisible()
  await expect(balloon).toHaveCount(0)

  // Once per session: log off and back in, no balloon.
  await page.getByRole("button", { name: "Start" }).click()
  await startMenu(page).getByRole("menuitem", { name: "Log Off" }).click()
  await tile(page).click()
  await page.waitForTimeout(2_600)
  await expect(balloon).toHaveCount(0)
})

test("tray speaker toggles mute", async ({ page }) => {
  await logIn(page)
  const speaker = page.getByRole("button", { name: "Mute sounds" })
  await speaker.click()
  await expect(page.getByRole("button", { name: "Unmute sounds" })).toHaveAttribute("aria-pressed", "true")
})

test("a deep link skips boot but still shows login", async ({ page }) => {
  await page.goto("/#/projects/devpilot")
  await expect(tile(page)).toBeVisible()
})

test("page title and description come from site.ts", async ({ page }) => {
  await page.goto("/")
  await expect(page).toHaveTitle("Shirish Maharjan — Cloud & Backend Engineer")
})
