import { expect, test } from "@playwright/test"

const PHONE = { width: 390, height: 844 }

test.describe("small screens", () => {
  test.use({ viewport: PHONE })

  test("PlainSite renders below 900px with the banner and every section", async ({ page }) => {
    await page.goto("/")
    await expect(page.getByText("Shirish XP is best on a desktop browser.")).toBeVisible()
    await expect(page.getByRole("heading", { level: 1, name: "Shirish Maharjan" })).toBeVisible()
    for (const name of ["Projects", "Experience", "Education", "Certifications", "Contact", "Resume"]) {
      await expect(page.getByRole("heading", { level: 2, name })).toBeVisible()
    }
    await expect(page.locator("#projects article")).toHaveCount(5)
    await expect(page.getByRole("heading", { level: 3, name: "Clover Tech Nepal" })).toBeVisible()
    await expect(page.getByText("Apr 2023 – Jul 2023")).toBeVisible()
    await expect(page.getByRole("link", { name: "Email" }).first()).toHaveAttribute(
      "href",
      "mailto:mshirish2002@gmail.com",
    )
    // No OS: no boot, no login, no taskbar.
    await expect(page.getByRole("button", { name: "Start" })).toHaveCount(0)
    await expect(page.getByRole("button", { name: /Shirish Maharjan/ })).toHaveCount(0)
  })

  test("the page scrolls and has no horizontal overflow", async ({ page }) => {
    await page.goto("/")
    await page.getByRole("navigation", { name: "Sections" }).getByRole("link", { name: "Resume" }).click()
    await expect.poll(() => page.evaluate(() => window.scrollY)).toBeGreaterThan(0)
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(PHONE.width)
  })

  test("a deep link scrolls to its section", async ({ page }) => {
    await page.goto("/#/projects/carttweak")
    await expect(page.locator("#project-carttweak")).toBeInViewport()
  })
})

test("resizing below 900px swaps in PlainSite, and back keeps the OS where it was", async ({ page }) => {
  await page.goto("/")
  await page.mouse.click(10, 10)
  await page.getByRole("button", { name: /Shirish Maharjan/ }).click()
  await page.getByRole("group", { name: "Desktop" }).getByRole("button", { name: "About Me" }).dblclick()
  await expect(page.getByRole("dialog", { name: "About Me" })).toBeVisible()

  await page.setViewportSize(PHONE)
  await expect(page.getByText("Shirish XP is best on a desktop browser.")).toBeVisible()
  await expect(page.getByRole("dialog")).toHaveCount(0)

  await page.setViewportSize({ width: 1440, height: 900 })
  await expect(page.getByRole("dialog", { name: "About Me" })).toBeVisible()
  await expect(page.getByText("Shirish XP is best on a desktop browser.")).toHaveCount(0)
})

test.describe("prerender", () => {
  test("index.html ships PlainSite as static HTML", async ({ request }) => {
    const html = await (await request.get("/")).text()
    expect(html).toContain("data-prerendered")
    expect(html).toContain("<h1")
    expect(html).toContain("Shirish XP is best on a desktop browser.")
    for (const name of ["Shirish XP", "Levant Table", "DevPilot", "CityFix AI", "CartTweak"])
      expect(html).toContain(name)
    const text = html.replace(/<style[\s\S]*?<\/style>|<script[\s\S]*?<\/script>|<[^>]*>/g, " ")
    expect(text).not.toMatch(/\+?\d[\d\s().-]{8,}\d/) // no phone number
  })

  test.describe("without JavaScript", () => {
    test.use({ javaScriptEnabled: false })

    test("wide screens still get the readable PlainSite", async ({ page }) => {
      await page.goto("/")
      await expect(page.getByRole("heading", { level: 1, name: "Shirish Maharjan" })).toBeVisible()
      await expect(page.getByRole("heading", { level: 2, name: "Projects" })).toBeVisible()
    })
  })

  test("with JavaScript on a wide screen the OS replaces it", async ({ page }) => {
    await page.goto("/")
    await expect(page.getByRole("status", { name: "Starting Shirish XP" })).toBeVisible()
    await expect(page.locator("[data-prerendered]")).toHaveCount(0)
    await expect(page.getByRole("heading", { level: 1, name: "Shirish Maharjan" })).toHaveCount(0)
  })
})

test("meta, Open Graph and Twitter tags come from site.ts", async ({ page }) => {
  await page.goto("/")
  const meta = (selector: string) => page.locator(`head meta[${selector}]`).getAttribute("content")
  const title = "Shirish Maharjan — Cloud & Backend Engineer"
  await expect(page).toHaveTitle(title)
  expect(await meta('name="description"')).toContain("Cloud & Backend Engineer")
  expect(await meta('property="og:title"')).toBe(title)
  expect(await meta('property="og:type"')).toBe("website")
  expect(await meta('property="og:image"')).toMatch(/\/og\.png$/)
  expect(await meta('name="twitter:card"')).toBe("summary_large_image")
  expect(await meta('name="twitter:image"')).toMatch(/\/og\.png$/)

  const og = await page.request.get("/og.png")
  expect(og.ok()).toBe(true)
  expect(og.headers()["content-type"]).toBe("image/png")
})
