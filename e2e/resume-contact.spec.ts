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

/** Make the resume PDF 404, to check the "not available" message. */
async function hideResume(page: Page) {
  await page.route("**/resume/*.pdf", (route) =>
    route.fulfill({ status: 404, contentType: "text/html", body: "Not found" }),
  )
}

const RESUME = "/resume/shirish-maharjan-resume.pdf"

test.describe("My Resume", () => {
  test("shows the one resume, with no version picker, and offers Download and Open", async ({ page }) => {
    const win = await openApp(page, "#/resume", "My Resume")
    const toolbar = win.getByRole("toolbar", { name: "My Resume toolbar" })
    await expect(toolbar.getByLabel("Version:")).toHaveCount(0)

    // The real file, committed in public/resume/, in the frame.
    // At the root, or under /releases/<id>/ in a release build (the release-base project).
    await expect(win.locator("iframe")).toHaveAttribute(
      "src",
      /^(\/releases\/[^/]+)?\/resume\/shirish-maharjan-resume\.pdf#toolbar=0&navpanes=0&view=FitH$/,
    )
    await expect(win.getByRole("status")).toHaveText("Shirish Maharjan — Cloud Support Associate resume")

    const download = toolbar.getByRole("link", { name: "Download" })
    await expect(download).toHaveAttribute("href", /^(\/releases\/[^/]+)?\/resume\/shirish-maharjan-resume\.pdf$/)
    await expect(download).toHaveAttribute("download", "shirish-maharjan-resume.pdf")
    await expect(toolbar.getByRole("link", { name: "Open in new tab" })).toHaveAttribute("target", "_blank")
  })

  test("the resume is served as a PDF that only the site may frame", async ({ request }) => {
    const res = await request.get(RESUME)
    expect(res.status()).toBe(200)
    expect(res.headers()["content-type"]).toContain("application/pdf")
    expect(res.headers()["x-frame-options"]).toBe("SAMEORIGIN")
    expect(res.headers()["content-security-policy"]).toContain("frame-ancestors 'self'")
    expect((await res.body()).subarray(0, 5).toString()).toBe("%PDF-")
  })

  test("a missing PDF shows a message instead of the site", async ({ page }) => {
    await hideResume(page)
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
