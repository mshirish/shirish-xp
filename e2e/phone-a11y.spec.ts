import { expect, test, type Locator, type Page } from "@playwright/test"
import { audit } from "./audit.ts"
import { mockContactApi } from "./contactApi.ts"

// Phone accessibility (docs/phone.md → Accessibility and quality). Runs on the phone device projects.

/**
 * Visible, interactive elements smaller than 44×44px. Targets inside a sentence (a marked word,
 * a link in a paragraph: words right beside them) are exempt, as in WCAG 2.5.8.
 */
function smallTargets(): string[] {
  const out: string[] = []
  const selector = "button, a[href], input:not([type=hidden]), textarea, select, [role=button], [tabindex='0']"
  const inSentence = (el: Element) =>
    [...(el.parentElement?.childNodes ?? [])].some(
      (n) => n !== el && n.nodeType === Node.TEXT_NODE && /\w/.test(n.textContent ?? ""),
    )
  for (const el of document.querySelectorAll<HTMLElement>(selector)) {
    if (el.closest("[aria-hidden=true], [inert]")) continue
    const style = getComputedStyle(el)
    if (style.display === "inline" || style.visibility === "hidden" || inSentence(el)) continue
    const r = el.getBoundingClientRect()
    if (r.width < 3 && r.height < 3) continue // visually hidden until focused (the Unlock button)
    if (!r.width || !r.height) continue
    if (r.width < 43.5 || r.height < 43.5) {
      const name = (el.getAttribute("aria-label") ?? el.textContent ?? "").trim().slice(0, 30)
      out.push(`${el.tagName.toLowerCase()} "${name}" ${Math.round(r.width)}×${Math.round(r.height)}`)
    }
  }
  return out
}

async function expectAccessible(page: Page) {
  await page.waitForTimeout(400) // let push and zoom animations finish
  expect(await page.evaluate(audit), "audit").toEqual([])
  expect(await page.evaluate(smallTargets), "tap targets").toEqual([])
}

const navTitle = (page: Page, name: string) => page.getByRole("heading", { level: 1, name, exact: true })

async function unlock(page: Page) {
  await page.getByRole("button", { name: "Unlock" }).focus()
  await page.keyboard.press("Enter")
}

/** Presses Tab until `target` has focus (at most `max` times). */
async function tabTo(page: Page, target: Locator, max = 60) {
  for (let i = 0; i < max; i++) {
    if (await target.evaluate((el) => el === document.activeElement)) return
    await page.keyboard.press("Tab")
  }
  await expect(target).toBeFocused()
}

test.describe("audit and tap targets", () => {
  test("lock and home screens", async ({ page }) => {
    await page.goto("/")
    await expectAccessible(page)
    await unlock(page)
    await expect(page.locator('[data-app="projects"]')).toBeVisible()
    await expectAccessible(page)
  })

  for (const [hash, title] of [
    ["#/about", "About Me"],
    ["#/projects", "Projects"],
    ["#/projects/devpilot", "DevPilot"],
    ["#/projects/levant-table", "Levant Table"],
    ["#/resume", "Résumé"],
    ["#/contact", "New Message"],
    ["#/glossary", "Glossary"],
    ["#/glossary/terraform", "Terraform"],
    ["#/pictures", "Photos"],
    ["#/calculator", "Calculator"],
  ] as const) {
    test(`${title} (${hash})`, async ({ page }) => {
      await page.goto(`/${hash}`)
      await unlock(page)
      await expect(navTitle(page, title)).toBeFocused()
      await expectAccessible(page)
    })
  }

  test("overlays: popover, action sheet, photo viewer, field error, alert", async ({ page }) => {
    await mockContactApi(page, 200)
    await page.goto("/?visit=0#/about")
    await unlock(page)
    await page.getByRole("button", { name: "APIs", exact: true }).click()
    await expect(page.getByRole("dialog", { name: "API" })).toBeVisible()
    await expectAccessible(page)

    await page.goto("/?visit=1#/projects")
    await unlock(page)
    await page.getByRole("button", { name: "Filter" }).click()
    await expect(page.getByRole("dialog", { name: "Filter projects" })).toBeVisible()
    await expectAccessible(page)

    await page.goto("/?visit=2#/pictures")
    await unlock(page)
    await page.locator("[data-photo]").first().click()
    await expectAccessible(page)

    await page.goto("/?visit=3#/contact")
    await unlock(page)
    await page.getByLabel("From:").fill("ada")
    await page.getByLabel("Subject:").focus()
    await expect(page.getByText(/valid email address/)).toBeVisible()
    await expectAccessible(page)
    await page.getByLabel("From:").fill("ada@example.com")
    await page.getByLabel("Subject:").fill("Hi")
    await page.getByRole("textbox", { name: "Message" }).fill("Hello")
    await page.getByRole("button", { name: "Send", exact: true }).click()
    await expect(page.getByRole("alertdialog", { name: "Message Sent" })).toBeVisible()
    await expectAccessible(page)
  })
})

test("keyboard only: unlock, an app, its action sheet, a pushed screen, back and Home", async ({ page }) => {
  await page.goto("/")
  // Unlock: Tab reaches the Unlock button (shown when focused), Enter presses it.
  await tabTo(page, page.getByRole("button", { name: "Unlock" }))
  await expect(page.getByRole("button", { name: "Unlock" })).toBeVisible()
  await page.keyboard.press("Enter")
  await expect(page.getByRole("heading", { level: 1, name: "Home screen" })).toBeFocused()

  await tabTo(page, page.locator('[data-app="projects"]'))
  await page.keyboard.press("Enter")
  await expect(navTitle(page, "Projects")).toBeFocused()

  // The Filter sheet: focus goes in, Esc closes it and focus comes back.
  const filter = page.getByRole("button", { name: "Filter" })
  await tabTo(page, filter)
  await page.keyboard.press("Enter")
  const sheet = page.getByRole("dialog", { name: "Filter projects" })
  await expect(sheet).toBeVisible()
  await expect(sheet.getByRole("button").first()).toBeFocused()
  await page.keyboard.press("Escape")
  await expect(sheet).toHaveCount(0)
  await expect(filter).toBeFocused()

  // Push a project, pop back: focus lands on each screen's title.
  await tabTo(page, page.locator("section li button").filter({ hasText: "DevPilot" }))
  await page.keyboard.press("Enter")
  await expect(navTitle(page, "DevPilot")).toBeFocused()
  await tabTo(page, page.locator("header").getByRole("button", { name: "Projects" }))
  await page.keyboard.press("Enter")
  await expect(navTitle(page, "Projects")).toBeFocused()

  await tabTo(page, page.getByRole("button", { name: "Home", exact: true }))
  await page.keyboard.press("Enter")
  await expect(page.locator('[data-app="projects"]')).toBeFocused()
})

/** Animations that visibly take time (the reduced-motion reset leaves 0.01ms ones behind). */
const movingAnimations = (page: Page) =>
  page.evaluate(
    () =>
      document
        .getAnimations()
        .filter((a) => a.playState === "running" && Number(a.effect?.getComputedTiming().duration ?? 0) > 1).length,
  )

test.describe("reduced motion", () => {
  test.use({ reducedMotion: "reduce" })

  test("push and pop cut instantly, with nothing animating", async ({ page }) => {
    await page.goto("/#/projects")
    await unlock(page)
    await expect(navTitle(page, "Projects")).toBeFocused()
    await page.locator("section li button").filter({ hasText: "DevPilot" }).click()
    await expect(navTitle(page, "DevPilot")).toBeFocused()
    expect(await movingAnimations(page)).toBe(0)
    await page.locator("header").getByRole("button", { name: "Projects" }).click()
    await expect(navTitle(page, "Projects")).toBeFocused()
    expect(await movingAnimations(page)).toBe(0)
  })
})

test.describe("200% zoom", () => {
  // Twice the zoom is half the CSS pixels: an iPhone 15 at 200% is 196px wide.
  test.use({ viewport: { width: 196, height: 426 } })

  for (const hash of ["", "#/projects/devpilot", "#/contact", "#/glossary", "#/calculator"]) {
    test(`nothing scrolls sideways and the title stays readable (${hash || "home"})`, async ({ page }) => {
      await page.goto(`/${hash}`)
      await unlock(page)
      await page.waitForTimeout(500)
      const overflow = await page.evaluate(() =>
        [...document.querySelectorAll<HTMLElement>("main, main section")]
          .filter((el) => getComputedStyle(el).visibility !== "hidden")
          .some((el) => el.scrollWidth > el.clientWidth + 1 && getComputedStyle(el).overflowX !== "auto"),
      )
      expect(overflow).toBe(false)
      if (hash) {
        const title = page.locator("section:not([inert]) > header h1").last()
        expect((await title.boundingBox())!.width).toBeGreaterThanOrEqual(40)
      }
    })
  }
})
