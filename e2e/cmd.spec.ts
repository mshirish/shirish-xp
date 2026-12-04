import { expect, test, type Page } from "@playwright/test"

async function openCmd(page: Page) {
  await page.goto("/#/cmd")
  await page.getByRole("button", { name: /Shirish Maharjan/ }).click()
  const win = page.getByRole("dialog", { name: "Command Prompt" })
  await expect(win).toBeVisible()
  const input = win.getByRole("textbox", { name: "Command" })
  await expect(input).toBeFocused()
  return { win, input, output: win.getByRole("log", { name: "Command Prompt output" }) }
}

test.describe("Command Prompt", () => {
  test("shows the banner and runs commands", async ({ page }) => {
    const { input, output } = await openCmd(page)
    await expect(output).toContainText("Shirish XP [Version 1.0.2026]")
    await expect(output).toContainText("(C) Shirish Maharjan. All rights reserved.")

    await input.fill("whoami")
    await input.press("Enter")
    await expect(output).toContainText("C:\\Users\\Shirish>whoami")
    await expect(output).toContainText("Cloud & Backend Engineer")
    await expect(input).toHaveValue("")

    await input.fill("foo")
    await input.press("Enter")
    await expect(output).toContainText("'foo' is not recognized as an internal or external command,")

    await input.fill("cls")
    await input.press("Enter")
    await expect(output).not.toContainText("Shirish XP [Version")
  })

  test("history, Tab completion and click-to-focus", async ({ page }) => {
    const { win, input } = await openCmd(page)
    await input.fill("ver")
    await input.press("Enter")
    await input.fill("help")
    await input.press("Enter")

    await input.press("ArrowUp")
    await expect(input).toHaveValue("help")
    await input.press("ArrowUp")
    await expect(input).toHaveValue("ver")
    await input.press("ArrowDown")
    await input.press("ArrowDown")
    await expect(input).toHaveValue("")

    await input.fill("open pro")
    await input.press("Tab")
    await expect(input).toHaveValue("open projects")
    await expect(input).toBeFocused()

    await input.blur()
    await win.getByRole("log").click()
    await expect(input).toBeFocused()
  })

  test("open opens another window and exit closes the prompt", async ({ page }) => {
    const { win, input } = await openCmd(page)
    await input.fill("open projects devpilot")
    await input.press("Enter")
    const projects = page.getByRole("dialog", { name: "My Projects" })
    await expect(projects).toBeVisible()
    await expect(projects.getByRole("textbox", { name: /address/i })).toHaveValue(
      "https://shirish.xp/projects/devpilot",
    )
    await expect.poll(() => page.evaluate(() => location.hash)).toBe("#/projects/devpilot")

    // My Projects now covers the prompt: bring it back from the taskbar, which focuses the input.
    await page.getByRole("group", { name: "Open windows" }).getByRole("button", { name: "Command Prompt" }).click()
    await expect(input).toBeFocused()
    await input.fill("exit")
    await input.press("Enter")
    await expect(win).toHaveCount(0)
    await expect(projects).toBeVisible()
  })
})
