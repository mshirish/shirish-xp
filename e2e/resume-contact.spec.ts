import { expect, test, type Page } from "@playwright/test"
import { mockContactApi } from "./contactApi.ts"

/** Deep-links into an app and logs in; resolves with its window. */
async function openApp(page: Page, hash: string, title: string) {
  await page.goto(`/${hash}`)
  await page.getByRole("button", { name: /Shirish Maharjan/ }).click()
  const win = page.getByRole("dialog", { name: title })
  await expect(win).toBeVisible()
  await page.mouse.move(1, 1)
  return win
}

/** Serve the resume PDFs (they're git-ignored, so CI has none) or make them 404. */
async function stubResume(page: Page, available: boolean) {
  await page.route("**/resume/*.pdf", (route) =>
    available
      ? route.fulfill({ status: 200, contentType: "application/pdf", body: "%PDF-1.4\n%%EOF\n" })
      : route.fulfill({ status: 404, contentType: "text/html", body: "Not found" }),
  )
}

test.describe("My Resume", () => {
  test("shows the Software Engineer PDF by default and switches versions", async ({ page }) => {
    await stubResume(page, true)
    const win = await openApp(page, "#/resume", "My Resume")
    const toolbar = win.getByRole("toolbar", { name: "My Resume toolbar" })
    const picker = toolbar.getByLabel("Version:")
    await expect(picker).toHaveValue("software-engineer")

    const frame = win.locator("iframe")
    await expect(frame).toHaveAttribute("src", /Software%20Engineer\.pdf#/)
    await expect(win.getByRole("status")).toHaveText("Shirish Maharjan — Software Engineer resume")

    const download = toolbar.getByRole("link", { name: "Download" })
    await expect(download).toHaveAttribute("download", "Shirish Maharjan Resume - Software Engineer.pdf")
    await expect(toolbar.getByRole("link", { name: "Open in new tab" })).toHaveAttribute("target", "_blank")

    await picker.selectOption("full-stack")
    await expect(frame).toHaveAttribute("src", /Full%20Stack\.pdf#/)
    await expect(download).toHaveAttribute("href", /Full%20Stack\.pdf$/)
    await expect(win.getByRole("status")).toHaveText("Shirish Maharjan — Full Stack resume")
  })

  test("a missing PDF shows a message instead of the site", async ({ page }) => {
    await stubResume(page, false)
    const win = await openApp(page, "#/resume", "My Resume")
    await expect(win.getByRole("heading", { name: /resume isn't available/ })).toBeVisible()
    await expect(win.locator("iframe")).toHaveCount(0)
    await expect(win.getByRole("button", { name: "Download" })).toBeDisabled()
    await expect(win.getByRole("status")).toHaveText("File not found")
  })
})

test.describe("Contact Me", () => {
  test("validates, sends to the contact API and clears the form", async ({ page }) => {
    const api = await mockContactApi(page, 200)
    const win = await openApp(page, "#/contact", "Contact Me")
    const status = win.getByRole("status")
    await expect(status).toHaveText("Compose a message to Shirish")
    await expect(win.getByLabel("To:")).toHaveValue("Shirish Maharjan <mshirish2002@gmail.com>")

    const toolbar = win.getByRole("toolbar", { name: "Contact Me toolbar" })
    for (const name of ["Cut", "Copy", "Paste"]) await expect(toolbar.getByRole("button", { name })).toBeDisabled()
    await expect(toolbar.getByRole("link", { name: "LinkedIn" })).toHaveAttribute("href", /linkedin\.com/)

    const send = toolbar.getByRole("button", { name: "Send Message" })
    await send.click()
    await expect(status).toHaveText("Check the highlighted fields.")
    const from = win.getByLabel("From:")
    await expect(from).toHaveAttribute("aria-invalid", "true")
    await expect(from).toBeFocused()
    await expect(win.getByText("Enter your email address.")).toBeVisible()
    await expect(win.getByText("Enter a subject.")).toBeVisible()
    await expect(win.getByText("Write a message.")).toBeVisible()

    await from.fill("not-an-email")
    await send.click()
    await expect(win.getByText(/valid email address/)).toBeVisible()

    await from.fill("ada@example.com")
    await win.getByLabel("Subject:").fill("Hello from Playwright")
    const message = win.getByRole("textbox", { name: "Message" })
    await message.fill("Nice portfolio.")
    await expect(win.getByText("15 / 5000")).toBeVisible()
    await send.click()

    await expect(status).toHaveText("Sending message…")
    await expect(send).toBeDisabled()
    await expect(status).toHaveText(/^Message sent/)
    await expect(from).toHaveValue("")
    await expect(message).toHaveValue("")
    expect(api.count).toBe(1)
    expect(api.bodies[0]).toMatchObject({ email: "ada@example.com", message: "Nice portfolio." })
  })

  test("the honeypot stays out of reach", async ({ page }) => {
    const win = await openApp(page, "#/contact", "Contact Me")
    const pot = win.locator('input[name="website"]')
    await expect(pot).toHaveAttribute("tabindex", "-1")
    // Its wrapper is clipped to 1px and hidden from assistive tech.
    const wrapper = pot.locator("..")
    await expect(wrapper).toHaveAttribute("aria-hidden", "true")
    const box = await wrapper.boundingBox()
    expect(box === null || (box.width <= 1 && box.height <= 1)).toBe(true)
  })
})
