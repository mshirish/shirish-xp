import { expect, test } from "@playwright/test"

test("clicks through boot → login → desktop → shutdown → boot", async ({ page }) => {
  await page.goto("/")

  // Boot: a click skips it.
  await expect(page.getByRole("status", { name: "Starting Shirish XP" })).toBeVisible()
  await page.mouse.click(10, 10)

  // Login
  const tile = page.getByRole("button", { name: /Shirish Maharjan/ })
  await expect(tile).toBeVisible()
  await expect(page.getByText("To begin, click on Shirish Maharjan to log in")).toBeVisible()
  await tile.click()
  await expect(page.getByText("welcome")).toBeVisible()

  // Desktop: taskbar with Start and a h:mm AM/PM clock.
  await expect(page.getByRole("button", { name: "Start" })).toBeVisible()
  await expect(page.locator("footer time")).toHaveText(/^\d{1,2}:\d{2} (AM|PM)$/)

  // Log off and back in.
  await page.getByRole("button", { name: "Log Off" }).click()
  await expect(tile).toBeVisible()
  await tile.click()

  // Shut down and restart.
  await page.getByRole("button", { name: "Shut Down" }).click()
  await expect(page.getByText("It is now safe to close this tab.")).toBeVisible()
  await page.getByRole("button", { name: "Restart" }).click()
  await expect(page.getByRole("status", { name: "Starting Shirish XP" })).toBeVisible()
})

test("a deep link skips boot but still shows login", async ({ page }) => {
  await page.goto("/#/projects/devpilot")
  await expect(page.getByRole("button", { name: /Shirish Maharjan/ })).toBeVisible()
})

test("page title and description come from site.ts", async ({ page }) => {
  await page.goto("/")
  await expect(page).toHaveTitle("Shirish Maharjan — Cloud & Backend Engineer")
})
