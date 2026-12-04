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
  await expect(thumbs(page)).toHaveCount(25)
  await expect(win.getByRole("status")).toHaveText("25 objects")

  // The default (1st) carries the Current badge.
  await expect(thumbs(page).nth(0)).toHaveAccessibleName("University Park, current desktop background")

  await thumbs(page).nth(2).click({ button: "right" })
  const menu = page.getByRole("menu", { name: "Picture" })
  await expect(menu.getByRole("menuitem")).toHaveText(["Open", "Set as Desktop Background"])
  await menu.getByRole("menuitem", { name: "Set as Desktop Background" }).click()
  await expect(menu).toHaveCount(0)

  await expect(win.getByRole("status")).toHaveText("Desktop background changed")
  await expect(thumbs(page).nth(2)).toHaveAccessibleName("Coes Beach, current desktop background")
  await expect(thumbs(page).nth(0)).toHaveAccessibleName("University Park")
  await expect(wallpaperLayer(page)).toHaveAttribute("data-wallpaper-id", "coes-beach")

  await page.reload()
  await logIn(page)
  await expect(wallpaperLayer(page)).toHaveAttribute("data-wallpaper-id", "coes-beach")
  const background = await wallpaperLayer(page)
    .locator("div")
    .last()
    .evaluate((el) => getComputedStyle(el).backgroundImage)
  expect(background).toContain("coes-beach-1920")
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
  await expect(win.getByRole("status")).toHaveText("Quinsigamond 2: 2560 × 1908")
  await expect(win.getByText("2560 × 1908", { exact: true })).toBeVisible()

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
  const viewer = page.getByRole("dialog", { name: "Coes Beach - Image Viewer" })
  await expect(viewer).toBeVisible()
  await expect(viewer.getByRole("img", { name: "Coes Beach" })).toBeVisible()
  await page.keyboard.press("ArrowRight")
  await expect(page.getByRole("dialog", { name: "Quinsigamond 2 - Image Viewer" })).toBeVisible()
  await expect(
    page.getByRole("group", { name: "Open windows" }).getByRole("button", { name: "Quinsigamond 2 - Image Viewer" }),
  ).toBeVisible()
  // Back to the first picture, then past it: the viewer wraps to the last one.
  for (let i = 0; i < 3; i++) await page.keyboard.press("ArrowLeft")
  await expect(page.getByRole("dialog", { name: "University Park - Image Viewer" })).toBeVisible()
  await page.keyboard.press("ArrowLeft")
  const jake = page.getByRole("dialog", { name: "Jake the Dog - Image Viewer" })
  await expect(jake).toBeVisible()

  // A portrait photo can be viewed but not set as the background.
  await page.keyboard.press("ArrowLeft")
  const portrait = page.getByRole("dialog", { name: "Sunset from my room - Image Viewer" })
  await expect(
    portrait.getByRole("button", { name: "Portrait photos can't be used as the background." }),
  ).toBeDisabled()
  await page.keyboard.press("ArrowRight")

  // The viewer's button sets the background, then shows it's already set.
  await jake.getByRole("button", { name: "Set as Desktop Background" }).click()
  await expect(wallpaperLayer(page)).toHaveAttribute("data-wallpaper-id", "jake-the-dog")
  await expect(jake.getByRole("button", { name: "This is your desktop background" })).toBeDisabled()
  await expect(thumbs(page).nth(24)).toHaveAccessibleName("Jake the Dog, current desktop background")
})

test("double-click opens the viewer; the task pane sets the background", async ({ page }) => {
  await logIn(page)
  const win = await openPictures(page)
  await thumbs(page).nth(1).dblclick()
  const viewer = page.getByRole("dialog", { name: "Quinsigamond - Image Viewer" })
  await expect(viewer).toBeVisible()
  // The viewer opens on top of the thumbnails; close it to get back to them.
  await viewer.getByRole("button", { name: "Close" }).click()

  await thumbs(page).nth(3).click()
  await win.getByRole("button", { name: "Set as desktop background" }).click()
  await expect(wallpaperLayer(page)).toHaveAttribute("data-wallpaper-id", "quinsigamond-2")
  await expect(win.getByRole("status")).toHaveText("Desktop background changed")
})

test("portrait photos can't be set as the background", async ({ page }) => {
  await logIn(page)
  const win = await openPictures(page)
  const winter3 = thumbs(page).filter({ hasText: "Winter 3" })
  await winter3.click()
  await expect(win.getByRole("status")).toHaveText("Portrait photos can't be used as the background.")
  await expect(win.getByRole("button", { name: "Set as desktop background" })).toBeDisabled()

  await winter3.click({ button: "right" })
  const menu = page.getByRole("menu", { name: "Picture" })
  await expect(menu.getByRole("menuitem", { name: "Open" })).toBeEnabled()
  await expect(menu.getByRole("menuitem", { name: "Set as Desktop Background" })).toBeDisabled()
  await page.keyboard.press("Escape")
  await expect(wallpaperLayer(page)).toHaveAttribute("data-wallpaper-id", "university-park")
})

test("Command Prompt lists and sets wallpapers", async ({ page }) => {
  await logIn(page, "/#/cmd")
  const input = page.getByRole("textbox", { name: "Command" })
  const output = page.getByRole("log", { name: "Command Prompt output" })
  await input.fill("wallpaper")
  await input.press("Enter")
  await expect(output).toContainText("University Park (current)")
  await expect(output).not.toContainText("Winter 3") // portrait: not a background
  await input.fill("wallpaper 4")
  await input.press("Enter")
  await expect(output).toContainText("Desktop background changed to Quinsigamond 2.")
  await expect(wallpaperLayer(page)).toHaveAttribute("data-wallpaper-id", "quinsigamond-2")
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
  await expect(wallpaperLayer(page)).toHaveAttribute("data-wallpaper-id", "university-park")
})

test("the Image Viewer fits a landscape and a portrait photo above its toolbar, without scrolling", async ({
  page,
}) => {
  await logIn(page)
  await openPictures(page)

  for (const title of ["University Park", "Winter 3"]) {
    await thumbs(page).filter({ hasText: title }).dblclick()
    const viewer = page.getByRole("dialog", { name: `${title} - Image Viewer` })
    await expect(viewer).toBeVisible()
    const image = viewer.getByRole("img", { name: title })
    await expect(image).toBeVisible()
    await expect.poll(() => image.evaluate((img: HTMLImageElement) => img.complete && img.naturalWidth > 0)).toBe(true)
    // Measure after the window's open animation (scale 0.96 → 1) has finished.
    await viewer.evaluate((el) => Promise.all(el.getAnimations({ subtree: true }).map((a) => a.finished)))

    const win = (await viewer.boundingBox())!
    const img = (await image.boundingBox())!
    const bar = (await viewer.getByRole("toolbar", { name: "Image Viewer toolbar" }).boundingBox())!

    // The toolbar sits below the photo, never over it.
    expect(bar.y).toBeGreaterThanOrEqual(img.y + img.height - 0.5)
    // The photo is wholly inside the window, and the toolbar inside it too.
    expect(img.x).toBeGreaterThanOrEqual(win.x)
    expect(img.y).toBeGreaterThanOrEqual(win.y)
    expect(img.x + img.width).toBeLessThanOrEqual(win.x + win.width + 0.5)
    expect(bar.y + bar.height).toBeLessThanOrEqual(win.y + win.height + 0.5)
    // No scrollbars: nothing that can scroll (overflow auto/scroll) has more content than room.
    const scrolls = await viewer.evaluate(
      (el) =>
        [el, ...el.querySelectorAll("*")].filter((n) => {
          const { overflowX, overflowY } = getComputedStyle(n)
          const canScroll = (o: string) => o === "auto" || o === "scroll"
          return (
            (canScroll(overflowY) && n.scrollHeight > n.clientHeight + 1) ||
            (canScroll(overflowX) && n.scrollWidth > n.clientWidth + 1)
          )
        }).length,
    )
    expect(scrolls).toBe(0)
    // The window was opened to the photo's shape: a portrait photo makes a taller-than-wide viewer.
    expect(win.height > win.width).toBe(title === "Winter 3")

    await viewer.getByRole("button", { name: "Close" }).click()
  }
})
