import { expect, test, type Page } from "@playwright/test"
import { glossary } from "../src/data/glossary.ts"
import { mockContactApi } from "./contactApi.ts"

// The phone apps (docs/phone.md → Apps). Runs on the phone device projects only.

const term = (id: string) => glossary.find((t) => t.id === id)!
const navTitle = (page: Page, name: string) => page.getByRole("heading", { level: 1, name, exact: true })

/** Unlocks with the keyboard and opens an app from the home screen. */
async function openApp(page: Page, id: string, title: string, hash = "") {
  await page.goto(`/${hash}`)
  await page.getByRole("button", { name: "Unlock" }).focus()
  await page.keyboard.press("Enter")
  if (!hash) await page.locator(`[data-app="${id}"]`).click()
  // Focus reaching the title means the screen has mounted and its effects (key listeners) have run.
  await expect(navTitle(page, title)).toBeFocused()
}

test.describe("About Me", () => {
  test("shows the header, experience, education, certifications and skills", async ({ page }) => {
    await openApp(page, "about", "About Me")
    await expect(page.getByText("Cloud & Backend Engineer").first()).toBeVisible()
    await expect(page.getByRole("heading", { name: "Experience" })).toBeVisible()
    await expect(page.getByText("Clover Tech Nepal, Kathmandu, Nepal")).toBeVisible()
    await expect(page.getByText("Islington College (London Metropolitan University)")).toBeVisible()

    // A certificate with a credential URL opens it; one still waiting for its URL isn't a link.
    const aws = page.getByRole("link", { name: /AWS Certified Solutions Architect/ })
    await expect(aws).toHaveAttribute("href", /^https:\/\/www\.credly\.com\//)
    await expect(aws).toHaveAttribute("target", "_blank")
    await expect(page.getByRole("link", { name: /Terraform Associate/ })).toHaveCount(0)
    await expect(page.getByText("HashiCorp Certified: Terraform Associate")).toBeVisible()

    await expect(page.getByRole("link", { name: "Simple view" })).toHaveAttribute("href", "?view=plain")
  })

  test("a marked word opens the glossary popover; Esc and a tap outside close it", async ({ page }) => {
    const api = term("api")
    await openApp(page, "about", "About Me")
    const word = page.getByRole("button", { name: "APIs", exact: true })
    const popover = page.getByRole("dialog", { name: api.term })

    await word.click()
    await expect(popover).toBeVisible()
    await expect(popover).toContainText(api.short)
    await expect(word).toHaveAttribute("aria-expanded", "true")

    await page.keyboard.press("Escape")
    await expect(popover).toHaveCount(0)
    await expect(word).toBeFocused()

    await word.click()
    await expect(popover).toBeVisible()
    await page.getByText("Cloud & Backend Engineer").first().click()
    await expect(popover).toHaveCount(0)
  })

  test("More in the popover opens the term in the Glossary", async ({ page }) => {
    await openApp(page, "about", "About Me")
    await page.getByRole("button", { name: "APIs", exact: true }).click()
    await page.getByRole("dialog", { name: "API" }).getByRole("button", { name: "More" }).click()
    await expect(navTitle(page, "API")).toBeVisible()
    await expect(page).toHaveURL(/#\/glossary\/api$/)
  })

  test("a skill row opens its popover and closes it again", async ({ page }) => {
    const docker = term("docker")
    await openApp(page, "about", "About Me")
    const row = page.getByRole("button", { name: "Docker", exact: true })
    await row.click()
    await expect(page.getByRole("dialog", { name: "Docker" })).toContainText(docker.short)
    await row.click()
    await expect(page.getByRole("dialog", { name: "Docker" })).toHaveCount(0)
  })

  test("a project link in the copy opens that project", async ({ page }) => {
    await openApp(page, "about", "About Me")
    await page.getByRole("button", { name: "CartTweak", exact: true }).click()
    await expect(navTitle(page, "CartTweak")).toBeVisible()
    await expect(page).toHaveURL(/#\/projects\/carttweak$/)
  })

  test("each paragraph is a section with a titled heading, in order", async ({ page }) => {
    await openApp(page, "about", "About Me")
    // "Education" is both a paragraph's title and the rows' section, so check the order, not uniqueness.
    const headings = await page.getByRole("heading", { level: 2 }).allTextContents()
    const titles = ["About", "How I got here", "Education", "Hackathons", "What I'm looking for"]
    expect(headings.slice(0, titles.length)).toEqual(titles)
  })

  test("the contact card opens Mail, Résumé and the LinkedIn profile", async ({ page }) => {
    await openApp(page, "about", "About Me")
    const card = page.getByRole("region", { name: "Shirish Maharjan" })
    await expect(card.getByRole("link", { name: /^LinkedIn/ })).toHaveAttribute("href", /linkedin\.com/)
    await card.getByRole("button", { name: "Mail", exact: true }).click()
    await expect(navTitle(page, "New Message")).toBeFocused()

    // A fresh load (the query forces one; a hash-only change would keep the page unlocked).
    await openApp(page, "about", "About Me", "?again#/about")
    await page.getByRole("region", { name: "Shirish Maharjan" }).getByRole("button", { name: "Résumé" }).click()
    await expect(navTitle(page, "Résumé")).toBeFocused()
  })
})

test.describe("Résumé", () => {
  test("each version opens its PDF in a new tab or downloads it, Software Engineer first", async ({ page }) => {
    await openApp(page, "resume", "Résumé")
    const groups = page.locator("section[aria-labelledby]")
    await expect(groups.locator("h2")).toHaveText(["Software Engineer", "Full Stack"])

    const open = page.getByRole("link", { name: /^Open in new tab \(Software Engineer\)/ })
    await expect(open).toHaveAttribute("href", "/resume/Shirish%20Maharjan%20Resume%20-%20Software%20Engineer.pdf")
    await expect(open).toHaveAttribute("target", "_blank")

    const download = page.getByRole("link", { name: "Download (Full Stack)" })
    await expect(download).toHaveAttribute("href", "/resume/Shirish%20Maharjan%20Resume%20-%20Full%20Stack.pdf")
    await expect(download).toHaveAttribute("download", "")
  })
})

test.describe("Projects", () => {
  /** The section headings on the open project page, in order. */
  const DESKTOP_ORDER = [
    "Screenshots",
    "What it is",
    "What I built",
    "How it works",
    "Tech",
    "Architecture",
    "Design decisions",
    "Limitations",
    "Credits",
  ]
  const rows = (page: Page) => page.locator("section li button")
  const status = (page: Page) => page.getByRole("status")
  /** True when every video on the page is paused (or there are none). */
  const allPaused = (page: Page) => page.evaluate(() => [...document.querySelectorAll("video")].every((v) => v.paused))

  test("lists every project; search and the Filter sheet narrow it", async ({ page }) => {
    await openApp(page, "projects", "Projects")
    await expect(rows(page)).toHaveCount(5)
    await expect(rows(page).first()).toContainText("Shirish XP")
    await expect(rows(page).filter({ hasText: "CityFix AI" })).toContainText("AI · Hackathon · 2nd of 15")
    await expect(status(page)).toHaveText("5 projects · tap one to see its video and details")

    await page.getByRole("searchbox", { name: "Search projects or tech" }).fill("django")
    await expect(rows(page)).toHaveCount(1)
    await expect(rows(page)).toContainText("Levant Table")
    await page.getByRole("searchbox").fill("")

    await page.getByRole("button", { name: "Filter" }).click()
    const sheet = page.getByRole("dialog", { name: "Filter projects" })
    await sheet.getByRole("button", { name: "Hackathon (2)" }).click()
    await expect(sheet).toHaveCount(0)
    await expect(page.getByRole("heading", { name: "Hackathon", level: 2 })).toBeVisible()
    await expect(rows(page)).toHaveCount(2)
    await expect(status(page)).toHaveText(/^2 projects/)
  })

  test("a project page has its buttons, sections in the desktop's order, and tech popovers", async ({ page }) => {
    await openApp(page, "projects", "Projects")
    await rows(page).filter({ hasText: "DevPilot" }).click()
    await expect(navTitle(page, "DevPilot")).toBeFocused()
    await expect(page).toHaveURL(/#\/projects\/devpilot$/)

    const screen = page.locator("section").filter({ has: navTitle(page, "DevPilot") })
    await expect(screen.getByRole("link", { name: /^Live demo/ })).toHaveAttribute("href", /^https:\/\//)
    await expect(screen.getByRole("link", { name: /^View code/ })).toHaveAttribute(
      "href",
      "https://github.com/mshirish/DevPilot",
    )

    const headings = await screen.locator("h2").allTextContents()
    const sections = headings.filter((h) => DESKTOP_ORDER.includes(h))
    expect(sections.length).toBeGreaterThanOrEqual(5)
    expect(sections).toEqual([...sections].sort((a, b) => DESKTOP_ORDER.indexOf(a) - DESKTOP_ORDER.indexOf(b)))

    // The architecture diagram scrolls sideways inside its box.
    const diagram = screen.locator('[role="region"]:has(> svg[role="img"])').first()
    expect(await diagram.evaluate((el) => el.scrollWidth > el.clientWidth)).toBe(true)

    const pill = screen.getByRole("button", { name: "TypeScript", exact: true })
    await pill.click()
    await expect(page.getByRole("dialog", { name: "TypeScript" })).toBeVisible()
    await page.keyboard.press("Escape")
    await expect(pill).toBeFocused()
  })

  test("the video loads nothing until a tap, plays inline, and pauses on back and on Home", async ({ page }) => {
    // Count video bytes: a phone shouldn't fetch any of it before the tap.
    const videoRequests: string[] = []
    page.on("request", (req) => {
      if (req.resourceType() === "media") videoRequests.push(req.url())
    })
    await openApp(page, "projects", "DevPilot", "#/projects/devpilot")
    const video = page.locator("video")
    await expect(video).toHaveAttribute("preload", "none")
    await expect(page.getByText("0:30", { exact: true })).toBeVisible()
    await page.waitForTimeout(500)
    expect(await allPaused(page)).toBe(true)
    expect(videoRequests).toEqual([])

    const play = page.getByRole("button", { name: /^Play video/ })
    await play.click()
    await expect.poll(() => video.evaluate((v: HTMLVideoElement) => !v.paused)).toBe(true)
    await expect(play).toHaveCount(0)

    await page.locator("header").getByRole("button", { name: "Projects" }).click()
    await expect(navTitle(page, "Projects")).toBeFocused()
    expect(await allPaused(page)).toBe(true)

    // Again, leaving with Home this time.
    await rows(page).filter({ hasText: "DevPilot" }).click()
    await page.getByRole("button", { name: /^Play video/ }).click()
    await expect
      .poll(() =>
        page
          .locator("video")
          .first()
          .evaluate((v: HTMLVideoElement) => !v.paused),
      )
      .toBe(true)
    await page.locator("header").getByRole("button", { name: "Projects" }).click()
    await page.getByRole("button", { name: "Home", exact: true }).click()
    await expect(page.locator('[data-app="projects"]')).toBeFocused()
    expect(await allPaused(page)).toBe(true)
  })
})

test.describe("Mail", () => {
  const send = (page: Page) => page.getByRole("button", { name: "Send", exact: true })
  const from = (page: Page) => page.getByLabel("From:")
  const subject = (page: Page) => page.getByLabel("Subject:")
  const message = (page: Page) => page.getByRole("textbox", { name: "Message" })

  async function fillValid(page: Page) {
    await from(page).fill("ada@example.com")
    await subject(page).fill("Hello from a phone")
    await message(page).fill("Nice portfolio.")
  }

  test("Send stays disabled until the form is valid; the signature isn't part of the message", async ({ page }) => {
    await openApp(page, "contact", "New Message")
    await expect(page.getByText("Shirish Maharjan", { exact: true })).toBeVisible()
    await expect(send(page)).toBeDisabled()

    await from(page).fill("ada")
    await subject(page).focus()
    await expect(from(page)).toHaveAttribute("aria-invalid", "true")
    await expect(page.getByText(/valid email address/)).toBeVisible()
    await expect(send(page)).toBeDisabled()

    await fillValid(page)
    await expect(from(page)).not.toHaveAttribute("aria-invalid")
    await expect(send(page)).toBeEnabled()

    await expect(page.getByText("Sent from Shirish OS")).toBeVisible()
    await expect(message(page)).toHaveValue("Nice portfolio.")

    const linkedin = page.getByRole("link", { name: /^Open my profile/ })
    await expect(linkedin).toHaveAttribute("href", /linkedin\.com/)
  })

  test("sends: 'Sending…' in the title, then Message Sent, and the form clears", async ({ page }) => {
    const api = await mockContactApi(page, 200)
    await openApp(page, "contact", "New Message")
    await fillValid(page)
    await send(page).click()

    await expect(navTitle(page, "Sending…")).toBeVisible()
    await expect(send(page)).toBeDisabled()
    const alert = page.getByRole("alertdialog", { name: "Message Sent" })
    await expect(alert).toBeVisible()
    await expect(from(page)).toHaveValue("")
    await expect(message(page)).toHaveValue("")

    await alert.getByRole("button", { name: "OK" }).click()
    await expect(alert).toHaveCount(0)
    await expect(navTitle(page, "New Message")).toBeVisible()
    await expect(from(page)).toBeFocused()

    // One request, carrying exactly what was typed: the signature isn't sent.
    expect(api.count).toBe(1)
    expect(api.bodies[0]).toEqual({
      email: "ada@example.com",
      subject: "Hello from a phone",
      message: "Nice portfolio.",
      website: "",
    })
  })

  test("a server error shows an alert with the reason and keeps the form", async ({ page }) => {
    await mockContactApi(page, 500)
    await openApp(page, "contact", "New Message")
    await fillValid(page)
    await send(page).click()

    const alert = page.getByRole("alertdialog", { name: "Message Not Sent" })
    await expect(alert).toBeVisible()
    await expect(alert).toContainText("could not be sent")
    await page.keyboard.press("Escape")
    await expect(alert).toHaveCount(0)
    await expect(from(page)).toHaveValue("ada@example.com")
    await expect(subject(page)).toHaveValue("Hello from a phone")
    await expect(message(page)).toHaveValue("Nice portfolio.")
    await expect(send(page)).toBeEnabled()
  })

  test("the honeypot is out of reach, and a bot that fills it sends nothing", async ({ page }) => {
    const api = await mockContactApi(page, 500)
    await openApp(page, "contact", "New Message")
    const pot = page.locator('input[name="website"]')
    await expect(pot).toHaveAttribute("tabindex", "-1")
    const wrapper = pot.locator("..")
    await expect(wrapper).toHaveAttribute("aria-hidden", "true")
    const box = await wrapper.boundingBox()
    expect(box === null || (box.width <= 1 && box.height <= 1)).toBe(true)

    // A bot is told it worked (so it moves on), and nothing reaches the API.
    await pot.fill("https://spam.example", { force: true })
    await fillValid(page)
    await send(page).click()
    await expect(page.getByRole("alertdialog", { name: "Message Sent" })).toBeVisible()
    expect(api.count).toBe(0)
  })
})

test.describe("Glossary", () => {
  test("searches, filters with the action sheet, and opens a term", async ({ page }) => {
    const terraform = term("terraform")
    await openApp(page, "glossary", "Glossary")
    await expect(page.getByRole("status")).toHaveText(`${glossary.length} terms`)

    await page.getByRole("searchbox", { name: "Search terms and descriptions" }).fill("terraform")
    await expect(page.getByRole("button", { name: /^Terraform/ })).toBeVisible()

    // Filter: Esc closes the sheet without changing anything; picking a category filters.
    const devops = glossary.filter((t) => t.category === "devops")
    await page.getByRole("searchbox").fill("")
    await page.getByRole("button", { name: "Filter" }).click()
    const sheet = page.getByRole("dialog", { name: "Categories" })
    await expect(sheet).toBeVisible()
    await page.keyboard.press("Escape")
    await expect(sheet).toHaveCount(0)
    await page.getByRole("button", { name: "Filter" }).click()
    await sheet.getByRole("button", { name: `DevOps (${devops.length})` }).click()
    await expect(sheet).toHaveCount(0)
    await expect(page.getByRole("status")).toHaveText(`${devops.length} terms`)

    await page.getByRole("button", { name: /^Terraform/ }).click()
    await expect(navTitle(page, "Terraform")).toBeFocused()
    // The list screen stays mounted underneath (and slides out alongside), so look in this screen only.
    const detail = page.locator("section").filter({ has: navTitle(page, "Terraform") })
    await expect(detail.getByText(terraform.short)).toBeVisible()
    const docs = page.getByRole("link", { name: /Official docs/ })
    await expect(docs).toHaveAttribute("href", terraform.docsUrl)
    await expect(docs).toHaveAttribute("target", "_blank")
    await expect(page).toHaveURL(/#\/glossary\/terraform$/)

    await page.locator("header").getByRole("button", { name: "Glossary" }).click()
    await expect(navTitle(page, "Glossary")).toBeFocused()
  })

  test("a deep link opens the term after unlocking", async ({ page }) => {
    await openApp(page, "glossary", "Terraform", "#/glossary/terraform")
  })
})

test.describe("Photos", () => {
  test("opens the viewer; Next, the arrow keys and a swipe move between photos", async ({ page }) => {
    await openApp(page, "pictures", "Photos")
    const count = await page.locator("[data-photo]").count()
    await page.locator("[data-photo]").first().click()
    await expect(navTitle(page, `1 of ${count}`)).toBeVisible()

    await page.getByRole("button", { name: "Next photo" }).click()
    await expect(navTitle(page, `2 of ${count}`)).toBeVisible()
    await page.keyboard.press("ArrowLeft")
    await expect(navTitle(page, `1 of ${count}`)).toBeVisible()
    await page.keyboard.press("ArrowLeft")
    await expect(navTitle(page, `${count} of ${count}`)).toBeVisible()

    const photo = (await page.locator("img[alt]").last().boundingBox())!
    const y = photo.y + photo.height / 2
    await page.mouse.move(photo.x + photo.width * 0.8, y)
    await page.mouse.down()
    await page.mouse.move(photo.x + photo.width * 0.2, y, { steps: 8 })
    await page.mouse.up()
    await expect(navTitle(page, `1 of ${count}`)).toBeVisible()
  })

  test("Set as Wallpaper sticks after a reload, under its own storage key", async ({ page }) => {
    await openApp(page, "pictures", "Photos")
    const before = await page.locator("[data-wallpaper]").getAttribute("data-wallpaper")
    const second = page.locator("[data-photo]").nth(1)
    const id = (await second.getAttribute("data-photo"))!
    expect(id).not.toBe(before)

    await second.click()
    await page.getByRole("button", { name: "Set as Wallpaper" }).click()
    await expect(page.getByRole("button", { name: "Wallpaper Set" })).toHaveAttribute("aria-disabled", "true")
    await expect(page.locator("[data-wallpaper]")).toHaveAttribute("data-wallpaper", id)

    await page.reload()
    await expect(page.getByTestId("unlock-knob")).toBeVisible()
    await expect(page.locator("[data-wallpaper]")).toHaveAttribute("data-wallpaper", id)
    const saved = await page.evaluate(() => ({
      phone: localStorage.getItem("shirish-os:wallpaper"),
      desktop: localStorage.getItem("shirish-xp:wallpaper"),
    }))
    expect(saved).toEqual({ phone: id, desktop: null })
  })
})

test.describe("Calculator", () => {
  const display = (page: Page) => page.locator("output")

  test("takes keyboard input, does × before +, phone-style %, and Error for ÷ 0", async ({ page }) => {
    await openApp(page, "calculator", "Calculator")
    await page.keyboard.type("12+7*2")
    await page.keyboard.press("Enter")
    await expect(display(page)).toHaveText("26")

    await page.keyboard.press("Escape")
    await expect(display(page)).toHaveText("0")

    await page.keyboard.type(".1+.2=")
    await expect(display(page)).toHaveText("0.3")

    await page.keyboard.type("200+10%=")
    await expect(display(page)).toHaveText("220")

    await page.keyboard.type("1/0")
    await page.keyboard.press("Enter")
    await expect(display(page)).toHaveText("Error")
    await page.keyboard.press("Escape")
    await expect(display(page)).toHaveText("0")
  })

  test("works by tapping keys, with C and AC", async ({ page }) => {
    await openApp(page, "calculator", "Calculator")
    const key = (name: string) => page.getByRole("button", { name, exact: true })
    await key("7").click()
    await key("multiply").click()
    await expect(key("multiply")).toHaveAttribute("aria-pressed", "true")
    await key("6").click()
    await expect(key("C (clear)")).toBeVisible()
    await key("equals").click()
    await expect(display(page)).toHaveText("42")
    await expect(key("AC (all clear)")).toBeVisible()
    await key("plus or minus").click()
    await expect(display(page)).toHaveText("-42")
  })
})
