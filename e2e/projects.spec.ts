import { expect, test, type Page } from "@playwright/test"

/** Deep-links into My Projects and logs in; resolves with the window. */
async function openProjects(page: Page, path = "/#/projects") {
  await page.goto(path)
  await page.getByRole("button", { name: /Shirish Maharjan/ }).click()
  const win = page.getByRole("dialog", { name: "My Projects" })
  await expect(win).toBeVisible()
  // The login click leaves the mouse over the page; park it so the status bar shows its default.
  await page.mouse.move(1, 1)
  return win
}

const address = (win: ReturnType<Page["getByRole"]>) => win.getByRole("textbox", { name: "Address" })

test("home: cards from data, filters and search", async ({ page }) => {
  const win = await openProjects(page)
  await expect(address(win)).toHaveValue("https://shirish.xp/projects")
  await expect(win.getByRole("status")).toHaveText("Select a project to view")

  const cards = win.getByRole("region", { name: "Projects" }).getByRole("listitem")
  await expect(cards).toHaveCount(5)
  await expect(cards.nth(0)).toContainText("Shirish XP")
  await expect(cards.nth(0)).toContainText("Cloud · Frontend")
  await expect(cards.nth(0)).not.toContainText("Video")
  await expect(cards.nth(1)).toContainText("Levant Table")
  await expect(cards.nth(1)).toContainText("Cloud · Backend")
  await expect(cards.nth(1)).toContainText("1 Video")
  await expect(cards.nth(1)).toContainText("3 images")
  await expect(cards.nth(4)).toContainText("1 Video")
  await expect(cards.nth(4)).not.toContainText("images")
  await expect(cards.nth(4)).toContainText("1st of 15 teams")

  const filters = win.getByRole("navigation", { name: "Filter projects" })
  await filters.getByRole("button", { name: "Hackathon" }).click()
  await expect(filters.getByRole("button", { name: "Hackathon" })).toHaveAttribute("aria-pressed", "true")
  await expect(cards).toHaveCount(2)
  await filters.getByRole("button", { name: "Frontend" }).click()
  await expect(cards).toHaveCount(1)
  await expect(cards.first()).toContainText("Shirish XP")

  await filters.getByRole("button", { name: "All" }).click()
  await win.getByRole("searchbox", { name: /Search projects/ }).fill("terraform")
  await expect(cards).toHaveCount(2)
  await expect(cards.nth(1)).toContainText("Levant Table")

  await win.getByRole("searchbox", { name: /Search projects/ }).fill("cobol")
  await expect(win.getByText("No projects match your search.")).toBeVisible()
  await win.getByRole("button", { name: "Show all projects" }).click()
  await expect(cards).toHaveCount(5)
})

test("opening a project updates address and hash; Back, Forward and Home work", async ({ page }) => {
  const win = await openProjects(page)
  const toolbar = win.getByRole("toolbar", { name: "My Projects toolbar" })
  await expect(toolbar.getByRole("button", { name: "Back" })).toBeDisabled()

  const card = win.getByRole("link", { name: /DevPilot/ })
  await card.hover()
  await expect(win.getByRole("status")).toHaveText("https://shirish.xp/projects/devpilot")
  await card.click()
  await expect(win.getByRole("heading", { name: "DevPilot", level: 3 })).toBeVisible()
  await expect(address(win)).toHaveValue("https://shirish.xp/projects/devpilot")
  await expect(page).toHaveURL(/#\/projects\/devpilot$/)
  await page.mouse.move(1, 1)
  await expect(win.getByRole("status")).toHaveText("Done")

  await toolbar.getByRole("button", { name: "Back" }).click()
  await expect(address(win)).toHaveValue("https://shirish.xp/projects")
  await expect(page).toHaveURL(/#\/projects$/)
  await expect(toolbar.getByRole("button", { name: "Forward" })).toBeEnabled()

  await toolbar.getByRole("button", { name: "Forward" }).click()
  await expect(win.getByRole("heading", { name: "DevPilot", level: 3 })).toBeVisible()

  await toolbar.getByRole("button", { name: "Home" }).click()
  await expect(win.getByRole("region", { name: "Projects" }).getByRole("listitem")).toHaveCount(5)
  await expect(toolbar.getByRole("button", { name: "Forward" })).toBeDisabled()
})

test("deep link opens a project page with every section in order", async ({ page }) => {
  const win = await openProjects(page, "/#/projects/levant-table")
  await expect(win.getByRole("heading", { name: "Levant Table", level: 3 })).toBeVisible()
  await expect(win.getByRole("link", { name: /Live demo/ })).toHaveAttribute(
    "href",
    "https://levant-table.onrender.com",
  )
  await expect(win.getByRole("link", { name: /^Repo/ })).toHaveAttribute(
    "href",
    "https://github.com/mshirish/Store-Website",
  )
  await expect(win.getByText(/Stripe test mode: card 4242/)).toBeVisible()

  const headings = await win.getByRole("heading", { level: 4 }).allTextContents()
  expect(headings).toEqual([
    "Screenshots",
    "What it is",
    "What I built",
    "Tech",
    "Architecture",
    "Verification on AWS",
    "Design decisions",
    "Limitations",
  ])

  // Architecture tabs: click and arrow keys
  const tabs = win.getByRole("tablist", { name: "Deployment" })
  await expect(tabs.getByRole("tab", { name: "Live today" })).toHaveAttribute("aria-selected", "true")
  await tabs.getByRole("tab", { name: "AWS" }).click()
  await expect(win.getByRole("heading", { name: "ALB + Auto Scaling + RDS" })).toBeVisible()
  await page.keyboard.press("ArrowLeft")
  await expect(tabs.getByRole("tab", { name: "Live today" })).toBeFocused()
  await expect(win.getByRole("heading", { name: "Render + Neon" })).toBeVisible()

  // Screenshots gallery arrows
  const gallery = win.getByRole("group", { name: "Levant Table screenshots" })
  await expect(gallery.getByText("1 / 3")).toBeVisible()
  await gallery.getByRole("button", { name: "Next image" }).click()
  await expect(gallery.getByText("2 / 3")).toBeVisible()
  await gallery.getByRole("button", { name: "Previous image" }).click()
  await gallery.getByRole("button", { name: "Previous image" }).click()
  await expect(gallery.getByText("3 / 3")).toBeVisible()
})

const projectVideo = (win: ReturnType<Page["getByRole"]>) => win.locator("figure video")
const videoState = (win: ReturnType<Page["getByRole"]>) =>
  projectVideo(win).evaluate((v: HTMLVideoElement) => ({ muted: v.muted, paused: v.paused, loop: v.loop }))

test("project video: muted autoplay, no poster or loop, pauses when the window is minimized", async ({ page }) => {
  const win = await openProjects(page, "/#/projects/devpilot")
  const video = projectVideo(win)
  await expect(video).toHaveAttribute("preload", "metadata")
  await expect(video).not.toHaveAttribute("poster")
  await expect(video).toHaveAccessibleName(/DevPilot demo/)
  await expect.poll(() => videoState(win)).toEqual({ muted: true, paused: false, loop: false })
  await expect(win.getByRole("button", { name: /^Play video/ })).toHaveCount(0)
  await expect(win.getByText("Recorded on a local copy")).toBeVisible()

  // A minimized window is display:none, so role queries can't see it; find the video directly.
  await win.getByRole("button", { name: "Minimize" }).click()
  await expect
    .poll(() => page.locator("video[preload=metadata]").evaluate((v: HTMLVideoElement) => v.paused))
    .toBe(true)
})

test("with reduced motion the banner stays until the visitor presses play", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" })
  const win = await openProjects(page, "/#/projects/carttweak")
  await expect(win.getByRole("heading", { name: "How it works", level: 4 })).toBeVisible()
  await expect(win.getByRole("heading", { name: "Credits", level: 4 })).toBeAttached()
  await expect(win.getByText("Live demo · soon")).toBeVisible()
  await page.waitForTimeout(500)
  expect((await videoState(win)).paused).toBe(true)

  await win.getByRole("button", { name: /^Play video: CartTweak/ }).click()
  await expect.poll(() => videoState(win)).toMatchObject({ paused: false, muted: true })
  await expect(win.getByRole("button", { name: /^Play video/ })).toHaveCount(0)
})

test("a card plays its video, muted and looping, while hovered", async ({ page }) => {
  const win = await openProjects(page)
  const card = win.getByRole("link", { name: /CityFix AI/ })
  const cardVideo = card.locator("video")
  await expect(cardVideo).toHaveAttribute("preload", "none")
  await card.hover()
  await expect(cardVideo).toHaveAttribute("data-visible")
  expect(await cardVideo.evaluate((v: HTMLVideoElement) => ({ muted: v.muted, loop: v.loop }))).toEqual({
    muted: true,
    loop: true,
  })
  await page.mouse.move(1, 1)
  await expect(cardVideo).not.toHaveAttribute("data-visible")
  expect(await cardVideo.evaluate((v: HTMLVideoElement) => v.paused)).toBe(true)
})

test("warmupUrl is fetched once per session, on first view", async ({ page }) => {
  let hits = 0
  await page.route("https://dev-pilot-blush.vercel.app/api/auth/config", (route) => {
    hits++
    return route.fulfill({ status: 200, body: "{}" })
  })
  const win = await openProjects(page)
  expect(hits).toBe(0)
  await win.getByRole("link", { name: /DevPilot/ }).click()
  await expect.poll(() => hits).toBe(1)
  await win.getByRole("toolbar", { name: "My Projects toolbar" }).getByRole("button", { name: "Back" }).click()
  await win.getByRole("link", { name: /DevPilot/ }).click()
  await expect(win.getByRole("heading", { name: "DevPilot", level: 3 })).toBeVisible()
  expect(hits).toBe(1)
})

test("unknown project slug shows a not-found page with a way home", async ({ page }) => {
  const win = await openProjects(page, "/#/projects/nope")
  await expect(win.getByRole("heading", { name: "The page cannot be displayed" })).toBeVisible()
  await expect(win.getByRole("status")).toHaveText("Cannot find the page")
  await win.getByRole("link", { name: "Go to all projects" }).click()
  await expect(address(win)).toHaveValue("https://shirish.xp/projects")
})
