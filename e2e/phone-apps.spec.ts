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
  await expect(navTitle(page, title)).toBeVisible()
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
