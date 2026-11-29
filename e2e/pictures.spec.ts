import { expect, test, type Page } from "@playwright/test"

const tile = (page: Page) => page.getByRole("button", { name: /Shirish Maharjan/ })

async function logIn(page: Page, path = "/") {
  await page.goto(path)
  if (!path.includes("#/")) await page.mouse.click(10, 10) // skip boot
  await tile(page).click()
  await expect(page.getByRole("button", { name: "Start" })).toBeVisible()
}

async function openPictures(page: Page) {
  await page.getByRole("group", { name: "Desktop" }).getByRole("button", { name: "My Pictures" }).dblclick()
  const win = page.getByRole("dialog", { name: "My Pictures" })
  await expect(win).toBeVisible()
  return win
}

const wallpaperLayer = (page: Page) => page.locator("[data-wallpaper]")
const thumbs = (page: Page) => page.getByRole("list", { name: "Pictures" }).getByRole("button")

test("set the 3rd picture from the context menu; it survives a reload", async ({ page }) => {
  await logIn(page)
  const win = await openPictures(page)
  await expect(thumbs(page)).toHaveCount(5)
  await expect(win.getByRole("status")).toHaveText("5 objects")

  // The default (1st) carries the Current badge.
  await expect(thumbs(page).nth(0)).toHaveAccessibleName("Default, current desktop background")

  await thumbs(page).nth(2).click({ button: "right" })
  const menu = page.getByRole("menu", { name: "Picture" })
  await expect(menu.getByRole("menuitem")).toHaveText(["Open", "Set as Desktop Background"])
  await menu.getByRole("menuitem", { name: "Set as Desktop Background" }).click()
  await expect(menu).toHaveCount(0)

  await expect(win.getByRole("status")).toHaveText("Desktop background changed")
  await expect(thumbs(page).nth(2)).toHaveAccessibleName("Autumn, current desktop background")
  await expect(thumbs(page).nth(0)).toHaveAccessibleName("Default")
  await expect(wallpaperLayer(page)).toHaveAttribute("data-wallpaper-id", "autumn")

  await page.reload()
  await logIn(page)
  await expect(wallpaperLayer(page)).toHaveAttribute("data-wallpaper-id", "autumn")
  const background = await wallpaperLayer(page).locator("div").last().evaluate((el) => getComputedStyle(el).backgroundImage)
  expect(background).toContain("autumn-1920")
})

test("selection, task pane, details and the Image Viewer by keyboard", async ({ page }) => {
  await logIn(page)
  const win = await openPictures(page)
  const setTask = win.getByRole("button", { name: "Set as desktop background" })
  await expect(setTask).toBeDisabled()
  await expect(win.getByText("Select a picture to see its details.")).toBeVisible()

  await thumbs(page).nth(3).click()
  await expect(thumbs(page).nth(3)).toHaveAttribute("aria-pressed", "true")
  await expect(setTask).toBeEnabled()
  await expect(win.getByRole("status")).toHaveText("Green Field: 2560 × 1440")
  await expect(win.getByText("2560 × 1440", { exact: true })).toBeVisible()

  // Arrow keys move the selection; Shift+F10 opens the context menu; Esc returns focus.
  await page.keyboard.press("ArrowLeft")
  await expect(thumbs(page).nth(2)).toBeFocused()
  await expect(thumbs(page).nth(2)).toHaveAttribute("aria-pressed", "true")
  await page.keyboard.press("Shift+F10")
  await expect(page.getByRole("menuitem", { name: "Open" })).toBeFocused()
  await page.keyboard.press("Escape")
  await expect(page.getByRole("menu", { name: "Picture" })).toHaveCount(0)
  await expect(thumbs(page).nth(2)).toBeFocused()

  // Enter opens the viewer, titled after the picture; arrows step through, wrapping.
  await page.keyboard.press("Enter")
  const viewer = page.getByRole("dialog", { name: "Autumn - Image Viewer" })
  await expect(viewer).toBeVisible()
  await expect(viewer.getByRole("img", { name: "Autumn" })).toBeVisible()
  await page.keyboard.press("ArrowRight")
  await expect(page.getByRole("dialog", { name: "Green Field - Image Viewer" })).toBeVisible()
  await expect(page.getByRole("group", { name: "Open windows" }).getByRole("button", { name: "Green Field - Image Viewer" })).toBeVisible()
  await page.keyboard.press("ArrowRight")
  await page.keyboard.press("ArrowRight")
  await expect(page.getByRole("dialog", { name: "Default - Image Viewer" })).toBeVisible()
  await page.keyboard.press("ArrowLeft")
  const halo = page.getByRole("dialog", { name: "Halo - Image Viewer" })

  // The viewer's button sets the background, then shows it's already set.
  await halo.getByRole("button", { name: "Set as Desktop Background" }).click()
  await expect(wallpaperLayer(page)).toHaveAttribute("data-wallpaper-id", "halo")
  await expect(halo.getByRole("button", { name: "This is your desktop background" })).toBeDisabled()
  await expect(thumbs(page).nth(4)).toHaveAccessibleName("Halo, current desktop background")
})

test("double-click opens the viewer; the task pane sets the background", async ({ page }) => {
  await logIn(page)
  const win = await openPictures(page)
  await thumbs(page).nth(1).dblclick()
  const viewer = page.getByRole("dialog", { name: "Night Bloom - Image Viewer" })
  await expect(viewer).toBeVisible()
  // The viewer opens on top of the thumbnails; close it to get back to them.
  await viewer.getByRole("button", { name: "Close" }).click()

  await thumbs(page).nth(3).click()
  await win.getByRole("button", { name: "Set as desktop background" }).click()
  await expect(wallpaperLayer(page)).toHaveAttribute("data-wallpaper-id", "green-field")
  await expect(win.getByRole("status")).toHaveText("Desktop background changed")
})

test("Command Prompt lists and sets wallpapers", async ({ page }) => {
  await logIn(page, "/#/cmd")
  const input = page.getByRole("textbox", { name: "Command" })
  const output = page.getByRole("log", { name: "Command Prompt output" })
  await input.fill("wallpaper")
  await input.press("Enter")
  await expect(output).toContainText("1   Default (current)")
  await input.fill("wallpaper 4")
  await input.press("Enter")
  await expect(output).toContainText("Desktop background changed to Green Field.")
  await expect(wallpaperLayer(page)).toHaveAttribute("data-wallpaper-id", "green-field")
})

test("#/pictures deep link, and My Pictures sits above About Me in the Start menu", async ({ page }) => {
  await logIn(page, "/#/pictures")
  await expect(page.getByRole("dialog", { name: "My Pictures" })).toBeVisible()
  expect(new URL(page.url()).hash).toBe("#/pictures")

  await page.getByRole("button", { name: "Start" }).click()
  const items = await page.getByRole("menu", { name: "Start menu" }).getByRole("menuitem").allInnerTexts()
  const right = items.map((t) => t.trim())
  expect(right.indexOf("My Pictures")).toBeGreaterThan(right.indexOf("Email"))
  expect(right.lastIndexOf("About Me")).toBe(right.indexOf("My Pictures") + 1)
})

test("an unknown saved wallpaper falls back to the default", async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem("shirish-xp:wallpaper", "deleted-picture"))
  await logIn(page)
  await expect(wallpaperLayer(page)).toHaveAttribute("data-wallpaper-id", "default")
})
