import { defineConfig, devices, type Project } from "@playwright/test"

const PORT = 4173

/** Specs that run on the phone devices only (and nowhere else). */
const PHONE_SPECS = /phone[^/\\]*\.spec\.ts$/

function phone(name: string, device: string, size: { width: number; height: number }): Project {
  return {
    name,
    testMatch: PHONE_SPECS,
    use: { ...devices[device], browserName: "chromium", viewport: size, screen: size },
  }
}

export default defineConfig({
  testDir: "e2e",
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? "github" : "list",
  use: {
    baseURL: `http://localhost:${PORT}`,
    trace: "on-first-retry",
  },
  projects: [
    {
      name: "chromium",
      testIgnore: PHONE_SPECS,
      use: { ...devices["Desktop Chrome"], viewport: { width: 1440, height: 900 } },
    },
    // The phone (docs/phone.md → Accessibility and quality), at the spec's sizes. Every device
    // runs in Chromium with its touch and mobile settings; WebKit isn't installed here.
    phone("iphone-se", "iPhone SE", { width: 375, height: 667 }),
    phone("iphone-15", "iPhone 15", { width: 393, height: 852 }),
    phone("pixel-7", "Pixel 7", { width: 412, height: 915 }),
    phone("ipad-mini", "iPad Mini", { width: 768, height: 1024 }),
  ],
  webServer: {
    command: `npm run preview -- --port ${PORT} --strictPort`,
    url: `http://localhost:${PORT}`,
    reuseExistingServer: !process.env.CI,
  },
})
