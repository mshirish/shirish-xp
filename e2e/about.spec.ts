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
  await expect(pane.getByRole("link", { name: /View credential/ })).toHaveAttribute(
    "href",
    /credly\.com\/badges\//,
  )

  const skills = pane.getByRole("button", { name: "Skills" })
  await expect(skills).toHaveAttribute("aria-expanded", "true")
  await expect(pane.getByText("Terraform")).toBeVisible()
  await skills.click()
  await expect(skills).toHaveAttribute("aria-expanded", "false")
  await expect(pane.getByText("Terraform")).toBeHidden()
  await skills.press("Enter")
  await expect(pane.getByText("Terraform")).toBeVisible()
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
