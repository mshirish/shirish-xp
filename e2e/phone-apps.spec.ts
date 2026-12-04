import { expect, test, type Page } from "@playwright/test"
import { glossary } from "../src/data/glossary.ts"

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
    await expect(key("clear")).toBeVisible()
    await key("equals").click()
    await expect(display(page)).toHaveText("42")
    await expect(key("all clear")).toBeVisible()
    await key("plus or minus").click()
    await expect(display(page)).toHaveText("-42")
  })
})
