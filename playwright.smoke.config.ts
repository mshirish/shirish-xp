import { defineConfig, devices } from "@playwright/test"

/**
 * The smoke suite: a few checks against a deployed site (release.yml and rollback.yml, after a
 * pointer moves). BASE_URL is the stage's URL; EXPECTED_SHA, when set, is the release it must serve.
 * Run by hand: BASE_URL=https://<domain> npm run smoke
 */
const baseURL = process.env.BASE_URL // checked in smoke/site.spec.ts, so tools can load this file

export default defineConfig({
  testDir: "smoke",
  retries: 1,
  reporter: process.env.CI ? [["github"], ["list"]] : "list",
  use: { baseURL, trace: "retain-on-failure" },
  projects: [{ name: "chromium", use: { ...devices["Desktop Chrome"], viewport: { width: 1440, height: 900 } } }],
})
