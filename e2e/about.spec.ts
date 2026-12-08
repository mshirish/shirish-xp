import { expect, test, type Page } from "@playwright/test"

/** Deep-links to About Me and logs in; resolves with the About Me dialog. */
async function openAbout(page: Page) {
  await page.goto("/#/about")
  await page.getByRole("button", { name: /Shirish Maharjan/ }).click()
  const about = page.getByRole("dialog", { name: "About Me" })
  await expect(about).toBeVisible()
  return about
}

test("About Me shows the bio, experience and education from data", async ({ page }) => {
  const about = await openAbout(page)
  await expect(about.getByRole("heading", { name: "About Me", level: 3 })).toBeVisible()
  await expect(about.getByText(/I'm Shirish, a Cloud & Backend Engineer/)).toBeVisible()
  await expect(about.getByRole("heading", { name: "Experience" })).toBeAttached()
  await expect(about.getByRole("heading", { name: /Clover Tech Nepal/ })).toBeAttached()
  await expect(about.getByText("DevOps Intern")).toBeAttached()
  await expect(about.getByText("Apr 2023 – Jul 2023")).toBeAttached()
  await expect(about.getByRole("link", { name: "Islington College (London Metropolitan University)" })).toBeAttached()
  await expect(about.getByRole("status")).toHaveText("Learn more about Shirish")
})

test("About Me toolbar: Back/Forward are disabled, My Projects and My Resume open those apps", async ({ page }) => {
  const about = await openAbout(page)
  const toolbar = about.getByRole("toolbar", { name: "About Me toolbar" })
  await expect(toolbar.getByRole("button", { name: "Back" })).toBeDisabled()
  await expect(toolbar.getByRole("button", { name: "Forward" })).toBeDisabled()

  await toolbar.getByRole("button", { name: "My Projects" }).click()
  await expect(page.getByRole("dialog", { name: "My Projects" })).toBeVisible()

  await about.getByRole("heading", { name: "About Me", level: 2 }).click()
  await toolbar.getByRole("button", { name: "My Resume" }).click()
  await expect(page.getByRole("dialog", { name: "My Resume" })).toBeVisible()
})

test("About Me task pane: links, collapsible boxes and the AWS credential", async ({ page }) => {
  const about = await openAbout(page)
  const pane = about.getByRole("navigation", { name: "About Me details" })

  await expect(pane.getByRole("link", { name: "GitHub" })).toHaveAttribute("href", "https://github.com/mshirish")
  await expect(pane.getByRole("link", { name: "Email" })).toHaveAttribute("href", "mailto:mshirish2002@gmail.com")
  await expect(pane.getByRole("link", { name: /View credential for AWS/ })).toHaveAttribute(
    "href",
    /credly\.com\/badges\//,
  )
  await expect(pane.getByRole("link", { name: /View credential for HashiCorp Certified: Terraform/ })).toHaveAttribute(
    "href",
    "https://www.credly.com/badges/e2c53a31-8ec3-449c-9812-aa5960d47e60/public_url",
  )
  await expect(pane.getByText("HashiCorp · December 2026")).toBeVisible()

  const skills = pane.getByRole("button", { name: "Skills" })
  await expect(skills).toHaveAttribute("aria-expanded", "true")
  await expect(pane.getByText("Terraform", { exact: true })).toBeVisible()
  await skills.click()
  await expect(skills).toHaveAttribute("aria-expanded", "false")
  await expect(pane.getByText("Terraform", { exact: true })).toBeHidden()
  await skills.press("Enter")
  await expect(pane.getByText("Terraform", { exact: true })).toBeVisible()
})

test("About Me menu bar: View collapses all boxes, File → Close closes the window", async ({ page }) => {
  const about = await openAbout(page)
  const menubar = about.getByRole("menubar")

  await menubar.getByRole("menuitem", { name: "View" }).click()
  await about.getByRole("menu", { name: "View" }).getByRole("menuitem", { name: "Collapse all" }).click()
  for (const name of ["Social Links", "Skills", "Certifications"]) {
    await expect(about.getByRole("button", { name })).toHaveAttribute("aria-expanded", "false")
  }

  // Keyboard: ArrowDown opens File and focuses Close; Escape closes the menu.
  await menubar.getByRole("menuitem", { name: "File" }).focus()
  await page.keyboard.press("ArrowDown")
  await expect(about.getByRole("menuitem", { name: "Close" })).toBeFocused()
  await page.keyboard.press("Escape")
  await expect(about.getByRole("menu")).toHaveCount(0)

  await menubar.getByRole("menuitem", { name: "File" }).click()
  await about.getByRole("menuitem", { name: "Close" }).click()
  await expect(page.getByRole("dialog", { name: "About Me" })).toHaveCount(0)
})

test("About Me in-text links open My Projects on a project, and other apps", async ({ page }) => {
  const about = await openAbout(page)
  await expect(about.getByText(/placed 1st of 15 teams at Hack4Good/)).toBeVisible()

  await about.getByRole("button", { name: "CityFix AI" }).click()
  const projects = page.getByRole("dialog", { name: "My Projects" })
  await expect(projects.getByRole("heading", { name: "CityFix AI", level: 3 })).toBeVisible()
  await expect(page).toHaveURL(/#\/projects\/cityfix-ai$/)
  // My Projects is the active window, above About Me.
  await expect(page.getByRole("group", { name: "Open windows" }).locator("[aria-pressed=true]")).toHaveText(
    "My Projects",
  )

  await about.getByRole("heading", { name: "About Me", level: 2 }).click()
  await about.getByRole("button", { name: "Contact Me" }).click()
  await expect(page.getByRole("dialog", { name: "Contact Me" })).toBeVisible()
})

test("hovering the Terraform skill shows its definition; clicking opens the Glossary on it", async ({ page }) => {
  const about = await openAbout(page)
  const pane = about.getByRole("navigation", { name: "About Me details" })
  const term = pane.getByRole("button", { name: "Terraform", exact: true })

  await term.hover()
  const tooltip = page.getByRole("tooltip").filter({ hasText: "Describes cloud infrastructure in code" })
  await expect(tooltip).toBeVisible()
  await expect(term).toHaveAccessibleDescription(/Describes cloud infrastructure in code/)
  await page.keyboard.press("Escape")
  await expect(tooltip).toBeHidden()

  await term.click()
  const glossary = page.getByRole("dialog", { name: "Glossary" })
  await expect(glossary).toBeVisible()
  await expect(page).toHaveURL(/#\/glossary\/terraform$/)
  const entry = glossary.locator('[data-term="terraform"]')
  await expect(entry).toHaveAttribute("data-highlighted")
  await expect(entry).toBeInViewport()
})
