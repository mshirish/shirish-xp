import type { Page } from "@playwright/test"

/**
 * Records every Content-Security-Policy violation on the page. `vite preview` sends the same
 * CSP as CloudFront (vite.config.ts → previewSecurityHeaders), so a violation here is one in
 * production. Call before the first goto; read the list at the end of the test.
 */
export async function watchCsp(page: Page): Promise<() => Promise<string[]>> {
  const console: string[] = []
  page.on("console", (msg) => {
    if (/Content[- ]Security[- ]Policy/i.test(msg.text())) console.push(msg.text())
  })
  await page.addInitScript(() => {
    const seen: string[] = []
    ;(window as unknown as { __csp: string[] }).__csp = seen
    document.addEventListener("securitypolicyviolation", (e) => {
      seen.push(`${e.effectiveDirective} blocked ${e.blockedURI || "inline"} (${e.sourceFile}:${e.lineNumber})`)
    })
  })
  return async () => [
    ...(await page.evaluate(() => (window as unknown as { __csp?: string[] }).__csp ?? [])),
    ...console,
  ]
}
