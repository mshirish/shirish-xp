import { readFileSync } from "node:fs"
import { describe, expect, it } from "vitest"
import { projects } from "../../data/projects"

// The site's Content-Security-Policy (CloudFront, and vite preview for e2e) lives in Terraform.
const headers = JSON.parse(
  readFileSync(new URL("../../../infra/modules/static-site/security-headers.json", import.meta.url), "utf8"),
) as { contentSecurityPolicy: Record<string, string> }

describe("Content-Security-Policy", () => {
  it("lets every project's warm-up request through connect-src", () => {
    const allowed = headers.contentSecurityPolicy["connect-src"]!.split(" ")
    for (const { slug, warmupUrl } of projects) {
      if (!warmupUrl) continue
      expect(allowed, `${slug}: add ${new URL(warmupUrl).origin} to connect-src`).toContain(new URL(warmupUrl).origin)
    }
  })
})
